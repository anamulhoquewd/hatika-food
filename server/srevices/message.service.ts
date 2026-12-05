import {
    MessageCreateInput,
    messageCreateZ,
    MessageUpdateInput,
    messageUpdateZ,
    mongoIdZ,
    querySchemaZ,
} from "@/validations"
import dotenv from "dotenv"
import mongoose from "mongoose"
import { schemaValidationError } from "../errors"
import Message from "../models/messages.model"
import { User } from "../models/user.model"
import pagination from "../utils/pagination"
import { transporter } from "../config/email"

dotenv.config()

export const register = async (body: MessageCreateInput) => {
  // Safe Parse for better error handling
  const validData = messageCreateZ.safeParse(body)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  try {
    // Create message
    const message = new Message(validData.data)

    // Save message
    const docs = await message.save()

    // send message to mailer service for sending email to admin
    // Send Email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: validData.data.email,
      subject: "We have received your message",
      text: `Hello ${validData.data.name},\n\nWe have received your message and will get back to you as soon as possible.\n\nBest regards,\n${validData.data.name}`,
    }

    const mailOptionsAdmin = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "New Message Received",
      text: `Hello Admin,\n\nA new message has been received with the following details:\n\nName: ${validData.data.name}\nEmail: ${validData.data.email}\nPhone: ${validData.data.phone ?? "N/A"}\nMessage: ${validData.data.message}\n\nBest regards,\nYour HATIKA E-commerce App`,
    }

    await transporter.sendMail(mailOptions)
    await transporter.sendMail(mailOptionsAdmin)

    return {
      success: {
        success: true,
        message: "message created successfully",
        data: docs,
      },
    }
  } catch (error: any) {
    return {
      serverError: {
        success: false,
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
      },
    }
  }
}

export const getMessages = async (queryParams: {
  page: number
  limit: number
  sortBy: string
  sortType: string

  search: string
}) => {
  // Safe Parse for better error handling
  const validData = querySchemaZ.safeParse({
    sortBy: queryParams.sortBy,
    sortType: queryParams.sortType,
  })

  // Return error if validation fails
  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid query parameters"),
    }
  }

  try {
    // Build query
    const query: any = {}
    if (queryParams.search) {
      query.$or = [
        { name: { $regex: queryParams.search, $options: "i" } },
        { email: { $regex: queryParams.search, $options: "i" } },
        { phone: { $regex: queryParams.search, $options: "i" } },
      ]
      if (mongoose.Types.ObjectId.isValid(queryParams.search)) {
        query.$or.push({
          _id: new mongoose.Types.ObjectId(queryParams.search),
        })
      }
    }

    // Allowable sort fields
    const sortField = ["createdAt", "updatedAt", "name", "email"].includes(
      queryParams?.sortBy
    )
      ? queryParams.sortBy
      : "createdAt"
    const sortDirection =
      validData.data.sortType.toLocaleLowerCase() === "asc" ? 1 : -1

    // Fetch users
    const users = await User.find(query)
      .sort({ [sortField]: sortDirection })
      .skip((queryParams.page - 1) * queryParams.limit)
      .limit(queryParams.limit)
      .exec()

    // Pagination
    const createPagination = pagination({
      page: queryParams.page,
      limit: queryParams.limit,
      total: users.length,
    })

    return {
      success: true,
      message: "Messages fetched successfully!",
      data: users,
      pagination: createPagination,
    }
  } catch (error: any) {
    return {
      serverError: {
        success: false,
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
      },
    }
  }
}

export const updateMessage = async ({
  id,
  body,
}: {
  body: MessageUpdateInput
  id: string
}) => {
  // Validation without NID for update
  const validData = messageUpdateZ.safeParse(body)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  try {
    const docs = await Message.findByIdAndUpdate(id, validData.data, {
      new: true,
    })

    return {
      success: {
        success: true,
        message: "Message updated successfully!",
        data: docs,
      },
    }
  } catch (error: any) {
    return {
      serverError: {
        success: false,
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
      },
    }
  }
}

export const deleteMessage = async (_id: string) => {
  // Validate ID
  const idValidation = mongoIdZ.safeParse({ _id: _id })
  if (!idValidation.success) {
    return { error: schemaValidationError(idValidation.error, "Invalid ID") }
  }

  try {
    const data = await Message.findById(idValidation.data._id)

    if (!data) {
      return {
        error: {
          message: `Message not found with provided ID!`,
        },
      }
    }

    // Delete message
    // await data.deleteOne()

    // Response
    return {
      success: {
        success: true,
        message: `Message deleted successfully!`,
      },
    }
  } catch (error: any) {
    return {
      serverError: {
        success: false,
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
      },
    }
  }
}
