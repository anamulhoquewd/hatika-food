import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3"
import { randomUUID } from "node:crypto"
import { r2, R2_BUCKET, R2_PUBLIC_URL } from "../config/r2"

const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "R2 operation failed"
}

function getErrorStack(error: unknown) {
  return error instanceof Error ? error.stack : null
}

export async function fileToBuffer(file: File) {
  const arrayBuffer = await file.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

export async function uploadSingleFile(
  file: File,
  folder: string | undefined = "tiltil-uploads"
) {
  try {
    if (!file) {
      return { error: { message: "No file provided" } }
    }

    const buffer = await fileToBuffer(file)

    if (!buffer || buffer.length === 0) {
      return { error: { message: "Failed to process file buffer" } }
    }

    const extension = imageExtensions[file.type]
    if (!extension) {
      return {
        error: { message: "Only JPEG, PNG, and WebP images are allowed" },
      }
    }

    const fileName = `${randomUUID()}.${extension}`
    const key = `${folder}/${fileName}`

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    })

    await r2.send(command)

    const url = `${R2_PUBLIC_URL}/${key}`

    return {
      success: {
        success: true,
        message: "File uploaded successfully",
        data: {
          url,
          key,
        },
      },
    }
  } catch (error: unknown) {
    console.error("Upload error →", getErrorMessage(error))
    return {
      serverError: {
        success: false,
        message: getErrorMessage(error),
        stack:
          process.env.NODE_ENV === "production" ? null : getErrorStack(error),
      },
    }
  }
}

// upload.ts — uploadMultipleFiles fix
export async function uploadMultipleFiles(
  images: { file: File; position: number; alt: string }[],
  folder: string | undefined
) {
  try {
    if (!Array.isArray(images) || images.length === 0) {
      return { error: { message: "files must be a non-empty array" } }
    }

    const results: {
      url: string
      key: string
      position: number
      alt: string
    }[] = []

    for (const image of images) {
      const uploaded = await uploadSingleFile(image.file, folder)

      if (uploaded.serverError || uploaded.error) {
        if (results.length) {
          await deleteMultipleFiles(results.map((result) => result.key))
        }
        if (uploaded.serverError) return { serverError: uploaded.serverError }
        return { error: uploaded.error }
      }
      if (!uploaded.success) {
        return { error: { message: "Failed to upload one of the files" } }
      }

      results.push({
        ...uploaded.success.data,
        position: image.position,
        alt: image.alt || "product-image",
      })
    }

    return {
      success: {
        success: true,
        message: "Multiple files uploaded successfully",
        data: results,
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        message: getErrorMessage(error),
        stack:
          process.env.NODE_ENV === "production" ? null : getErrorStack(error),
      },
    }
  }
}

export async function deleteSingleFile(key: string) {
  try {
    if (!key) {
      return { error: { message: "key is required" } }
    }

    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
    })

    await r2.send(command)

    return {
      success: true,
      message: "File deleted successfully",
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        message: getErrorMessage(error),
      },
    }
  }
}

export async function deleteMultipleFiles(keys: string[]) {
  try {
    if (!Array.isArray(keys) || keys.length === 0) {
      return { error: { message: "keys must be a non-empty array" } }
    }

    const command = new DeleteObjectsCommand({
      Bucket: R2_BUCKET,
      Delete: {
        Objects: keys.map((id) => ({
          Key: id, // same as key (your stored key)
        })),
        Quiet: false, // return deleted results
      },
    })

    const result = await r2.send(command)
    if (result.Errors?.length) {
      return {
        serverError: {
          success: false,
          message: `Failed to delete ${result.Errors.length} R2 object(s)`,
        },
      }
    }

    return {
      success: true,
      message: "Multiple files deleted successfully",
      data: {
        deleted: result.Deleted || [],
        errors: result.Errors || [],
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        message: getErrorMessage(error),
        stack:
          process.env.NODE_ENV === "production" ? null : getErrorStack(error),
      },
    }
  }
}