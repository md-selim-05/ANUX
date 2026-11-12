import axios from "axios";
function getErrorMessage(error) {
    if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;
        if (typeof responseData === "string")
            return responseData;
        if (typeof responseData === "object" && responseData !== null && "message" in responseData) {
            const message = responseData.message;
            if (typeof message === "string")
                return message;
        }
    }
    return error instanceof Error ? error.message : "Judge0 API error";
}
export const runJudge0Batch = async (sourceCode, languageId, testCases) => {
    const apiLink = process.env.JUDGE0_BATCH_API_BATCH_LINK;
    const apiKey = process.env.JUDGE0_BATCH_API_KEY;
    if (!apiLink || !apiKey) {
        return { success: false, result: "Code execution is not configured. Set the Judge0 API endpoint and key." };
    }
    const headers = {
        "content-type": "application/json",
        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
        "X-RapidAPI-Key": apiKey,
    };
    try {
        const submissions = testCases.map((testCase) => ({
            source_code: sourceCode,
            language_id: languageId,
            stdin: testCase.input,
            expected_output: testCase.output,
            base64_encoded: false,
        }));
        const created = await axios.post(apiLink, { submissions }, { headers, timeout: 15000 });
        const tokens = created.data.map(({ token }) => token);
        if (tokens.length === 0) {
            return { success: false, result: "Judge0 did not accept any test cases." };
        }
        for (let attempt = 0; attempt < 60; attempt++) {
            const response = await axios.get(`${apiLink}?tokens=${tokens.join(",")}`, { headers, timeout: 15000 });
            const results = response.data.submissions;
            if (results.every((result) => result.status.id > 2)) {
                return { success: true, result: results };
            }
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
        return { success: false, result: "Code execution timed out while waiting for Judge0." };
    }
    catch (error) {
        const message = getErrorMessage(error);
        console.error("Judge0 batch error:", message);
        return { success: false, result: message };
    }
};
