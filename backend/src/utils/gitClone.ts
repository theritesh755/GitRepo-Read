
import { exec } from "child_process";
import { promisify } from "util";
import AppError from "./AppError";

const asyncExecute = promisify(exec);

export const cloneRepository = async (
    repositoryLink: string,
    folderName: string
): Promise<string> => {

    console.log("gitClone Reached");

    try {
        const { stdout } = await asyncExecute(
            `git clone "${repositoryLink}" "${folderName}"`
        );

        return stdout;

    } catch (error) {
        throw new AppError("Failed to clone repository", 500);
    }
};


