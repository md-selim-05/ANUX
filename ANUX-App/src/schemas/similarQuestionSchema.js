import { z } from "zod";
export const databaseId = z.string().regex(/^c[a-z0-9]{24}$/i, "Invalid database ID");
export const similarQuestionValidation = z.object({
    _id: databaseId,
    title: z.string().min(6, { message: "Titel mustbe atleast 6 charecters" }),
    level: z.string().max(6, { message: "Level consist maximum 6 charecters" })
});
