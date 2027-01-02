"use server";

import { InputFile } from "node-appwrite/file";
import { createAdminClient, createSessionClient } from "../appwrite";
import { appwriteConfig } from "../appwrite/config";
import { ID, Query, type Databases, type Models } from "node-appwrite";
import { constructFileUrl, getFileType, parseStringify } from "../utils";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./user.actions";
import { navigation } from "next/cache";

const handleError = (error: unknown, message: string): never => {
    console.error(error, message);
    throw error;
};

export const uploadFile = async ({ file, ownerId, accountId, path }: UploadFileProps) => {
    const { storage, databases } = await createAdminClient();

    try {
        const currentUser = await getCurrentUser();
        if (
            !currentUser ||
            currentUser.$id !== ownerId ||
            currentUser.accountId !== accountId
        ) {
            throw new Error("Unauthorized");
        }

        const inputFile = InputFile.fromBuffer(file, file.name);

        const bucketFile = await storage.createFile(
            appwriteConfig.bucketId,
            ID.unique(),
            inputFile,
        );

        const fileDocument = {
            type: getFileType(bucketFile.name).type,
            name: bucketFile.name,
            url: constructFileUrl(bucketFile.$id),
            extension: getFileType(bucketFile.name).extension,
            size: bucketFile.sizeOriginal,
            owner: ownerId,
            accountId,
            users: [],
            bucketFileId: bucketFile.$id,
        };

        const newFile = await databases
            .createDocument(
                appwriteConfig.databaseId,
                appwriteConfig.filesCollectionId,
                ID.unique(),
                fileDocument,
            )
            .catch(async (error: unknown) => {
                await storage.deleteFile(appwriteConfig.bucketId, bucketFile.$id);
                handleError(error, "Failed to create file document");
            });

        revalidatePath(path);
        return parseStringify(newFile);
    } catch (error) {
        handleError(error, "Failed to upload file");
    }
};

type UserDocument = Models.Document & { email: string };

const createQueries = (
    currentUser: UserDocument,
    types: string[],
    searchText: string,
    sort: string,
    limit?: number,
) => {
    const queries = [
        Query.or([
            Query.equal("owner", [currentUser.$id]),
            Query.contains("users", [currentUser.email]),
        ]),
    ];

    if (types.length > 0) {
        queries.push(Query.equal("type", types));
    }
    if (searchText) {
        queries.push(Query.contains("name", searchText));
    }
    if (limit) {
        queries.push(Query.limit(limit));
    }

    const [sortBy = "$createdAt", orderBy = "desc"] = sort.split("-");
    queries.push(orderBy === "asc" ? Query.orderAsc(sortBy) : Query.orderDesc(sortBy));
    return queries;
};

const listAllDocuments = async <T extends Models.Document>(
    databases: Databases,
    queries: string[],
): Promise<T[]> => {
    const documents: T[] = [];
    let cursor: string | undefined;
    let total = 0;

    do {
        const result = await databases.listDocuments<T>(
            appwriteConfig.databaseId,
            appwriteConfig.filesCollectionId,
            [
                ...queries,
                Query.limit(100),
                ...(cursor ? [Query.cursorAfter(cursor)] : []),
            ],
        );
        documents.push(...result.documents);
        total = result.total;
        cursor = result.documents.at(-1)?.$id;
    } while (cursor && documents.length < total);

    return documents;
};

const getOwnedFile = async (fileId: string) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error("User not found");

    const { databases } = await createAdminClient();
    const result = await databases.listDocuments(
        appwriteConfig.databaseId,
        appwriteConfig.filesCollectionId,
        [
            Query.equal("$id", [fileId]),
            Query.equal("owner", [currentUser.$id]),
            Query.limit(1),
        ],
    );

    return result.documents[0] ?? null;
};

export const getFiles = async ({
    types = [],
    searchText = "",
    sort = "$createdAt-desc",
    limit,
}: GetFilesProps) => {
    await navigation();
    const { databases } = await createAdminClient();
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) throw new Error("User not found");
        const queries = createQueries(currentUser, types, searchText, sort, limit);
        const files = await databases.listDocuments(
            appwriteConfig.databaseId,
            appwriteConfig.filesCollectionId,
            [...queries, Query.select(["*", "owner.*"])],
        );
        return parseStringify(files);
    } catch (error) {
        handleError(error, "Failed to get files");
    }
};

export const getTotalFileSize = async ({
    types,
    searchText = "",
}: Pick<GetFilesProps, "types" | "searchText">): Promise<number> => {
    await navigation();
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) throw new Error("User not found");

        const { databases } = await createAdminClient();
        const documents = await listAllDocuments<Models.Document & { size: number }>(
            databases,
            [
                ...createQueries(currentUser, types, searchText, "$createdAt-asc"),
                Query.select(["$id", "size"]),
            ],
        );

        return documents.reduce((total, file) => total + file.size, 0);
    } catch (error) {
        return handleError(error, "Failed to calculate total file size");
    }
};

export const renameFile = async ({ fileId, name, extension, path }: RenameFileProps) => {
    const { databases } = await createAdminClient();
    try {
        if (!(await getOwnedFile(fileId))) throw new Error("Unauthorized");
        const newName = `${name}.${extension}`;
        const updatedFile = await databases.updateDocument(
            appwriteConfig.databaseId,
            appwriteConfig.filesCollectionId,
            fileId,
            {
                name: newName,
            },
        );

        revalidatePath(path);
        return parseStringify(updatedFile);
    } catch (error) {
        handleError(error, "Failed to rename the file");
    }
};

export const updateFileUsers = async ({ fileId, emails, path }: UpdateFileUsersProps) => {
    const { databases } = await createAdminClient();
    try {
        if (!(await getOwnedFile(fileId))) throw new Error("Unauthorized");

        const normalizedEmails = [
            ...new Set(emails.map(email => email.trim().toLowerCase()).filter(Boolean)),
        ];
        if (normalizedEmails.some(email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
            throw new Error("Invalid email address");
        }

        const updatedFile = await databases.updateDocument(
            appwriteConfig.databaseId,
            appwriteConfig.filesCollectionId,
            fileId,
            {
                users: normalizedEmails,
            },
        );

        revalidatePath(path);
        return parseStringify(updatedFile);
    } catch (error) {
        handleError(error, "Failed to update file users");
    }
};

export const deleteFile = async ({ fileId, path }: DeleteFileProps) => {
    const { databases, storage } = await createAdminClient();
    try {
        const ownedFile = await getOwnedFile(fileId);
        if (!ownedFile) throw new Error("Unauthorized");

        const deletedFile = await databases.deleteDocument(
            appwriteConfig.databaseId,
            appwriteConfig.filesCollectionId,
            fileId,
        );

        if (deletedFile) {
            await storage.deleteFile(appwriteConfig.bucketId, ownedFile.bucketFileId);
        }

        revalidatePath(path);
        return parseStringify({ status: "success" });
    } catch (error) {
        handleError(error, "Failed to delete file");
    }
};

// ============================== TOTAL FILE SPACE USED
export async function getTotalSpaceUsed() {
    await navigation();
    try {
        const { databases } = await createSessionClient();
        const currentUser = await getCurrentUser();
        if (!currentUser) throw new Error("User is not authenticated.");

        const files = await listAllDocuments<
            Models.Document & {
                type: FileType;
                size: number;
                $updatedAt: string;
            }
        >(
            databases,
            [
                Query.equal("owner", [currentUser.$id]),
                Query.select(["$id", "type", "size", "$updatedAt"]),
            ],
        );

        const totalSpace = {
            image: { size: 0, latestDate: "" },
            document: { size: 0, latestDate: "" },
            video: { size: 0, latestDate: "" },
            audio: { size: 0, latestDate: "" },
            other: { size: 0, latestDate: "" },
            used: 0,
            all: 2 * 1024 * 1024 * 1024 /* 2GB available bucket storage */,
        };

        files.forEach(file => {
            const fileType = file.type as FileType;
            totalSpace[fileType].size += file.size;
            totalSpace.used += file.size;

            if (
                !totalSpace[fileType].latestDate ||
                new Date(file.$updatedAt) > new Date(totalSpace[fileType].latestDate)
            ) {
                totalSpace[fileType].latestDate = file.$updatedAt;
            }
        });

        return parseStringify(totalSpace);
    } catch (error) {
        handleError(error, "Error calculating total space used:, ");
    }
}
