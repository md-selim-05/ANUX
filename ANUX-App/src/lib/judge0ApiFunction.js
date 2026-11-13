
import axios from "axios";

function getErrorMessage(error) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;

        if (typeof responseData === "string") {
            return responseData;
        }

        if (typeof responseData === "object" && responseData !== null) {
            if (typeof responseData.message === "string") {
                return responseData.message;
            }

            if (typeof responseData.error === "string") {
                return responseData.error;
            }
        }
    }

    return error instanceof Error
        ? error.message
        : "OnlineCompiler API error";
}

export const runJudge0Batch = async (sourceCode, languageId, testCases) => {
    const apiLink = process.env.JUDGE0_BATCH_API_BATCH_LINK;
    const apiKey = process.env.JUDGE0_BATCH_API_KEY;

    if (!apiLink || !apiKey) {
        return {
            success: false,
            result: "Code execution is not configured. Check your OnlineCompiler environment variables.",
        };
    }

    if (!Array.isArray(testCases) || testCases.length === 0) {
        return {
            success: false,
            result: "No test cases provided.",
        };
    }

    const baseUrl = apiLink.replace(/\/+$/, "");
    const batchUrl = `${baseUrl}/submissions/batch`;

    const headers = {
        "Content-Type": "application/json",
        "X-Auth-Token": apiKey,
    };

    try {
        const allResults = [];

        // OnlineCompiler allows a maximum of 20 submissions per batch.
        const chunks = [];

        for (let i = 0; i < testCases.length; i += 20) {
            chunks.push(testCases.slice(i, i + 20));
        }

        // Process batches sequentially to avoid exceeding pending limits.
        for (const chunk of chunks) {
            const submissions = chunk.map((testCase) => ({
                source_code: sourceCode,
                language_id: languageId,
                stdin: testCase.input ?? "",
                expected_output: testCase.output,
                base64_encoded: false,
            }));

            // Create batch submissions.
            const created = await axios.post(
                batchUrl,
                { submissions },
                { headers, timeout: 20000 }
            );

            const tokens = Array.isArray(created.data)
                ? created.data.map(({ token }) => token)
                : [];

            if (tokens.length !== chunk.length || tokens.some((token) => !token)) {
                return {
                    success: false,
                    result: "OnlineCompiler did not return valid submission tokens.",
                };
            }

            let results = null;

            // Poll until every test case has completed.
            for (let attempt = 0; attempt < 60; attempt++) {
                const response = await axios.get(batchUrl, {
                    headers,
                    params: {
                        tokens: tokens.join(","),
                    },
                    timeout: 20000,
                });

                results = response.data.submissions;

                if (
                    !Array.isArray(results) ||
                    results.length !== tokens.length
                ) {
                    throw new Error("Invalid batch response from OnlineCompiler.");
                }

                const completed = results.every(
                    (result) =>
                        result.status && result.status.id > 2
                );

                if (completed) {
                    break;
                }

                results = null;

                await new Promise((resolve) =>
                    setTimeout(resolve, 1000)
                );
            }

            if (!results) {
                return {
                    success: false,
                    result: "Code execution timed out while waiting for OnlineCompiler.",
                };
            }

            allResults.push(...results);
        }

        return {
            success: true,
            result: allResults,
        };

    } catch (error) {
        const message = getErrorMessage(error);

        console.error("OnlineCompiler batch error:", message);

        return {
            success: false,
            result: message,
        };
    }
};
