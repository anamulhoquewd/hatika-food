import {
  changePasswordZ,
  forgotPasswordZ,
  IUser,
  loginZ,
  mongoIdZ,
  passwordResetZ,
  querySchemaZ,
  resetTokenZ,
  UserCreateInput,
  userCreateZ,
  UserUpdateInput,
  userUpdateZ,
} from "@/validations"
import dotenv from "dotenv"
import crypto from "crypto"
import mongoose from "mongoose"
import { transporter } from "../config/email"
import { schemaValidationError } from "../errors"
import { User } from "../models/user.model"
import pagination from "../utils/pagination"
import { generateAccessToken } from "../utils/utility"

dotenv.config()

export const register = async (body: UserCreateInput) => {
  // Safe Parse for better error handling
  const validData = userCreateZ.safeParse(body)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: validData.data.email }, { phone: validData.data.phone }],
    })

    if (existingUser) {
      return {
        error: {
          message: "Sorry! This user already exists.",
          fields: [
            {
              name: "email",
              message: "Email must be unique",
            },
            {
              name: "phone",
              message: "Phone number must be unique",
            },
          ],
        },
      }
    }

    // Create user
    const user = new User(validData.data)

    // Save user
    const docs = await user.save()

    return {
      success: {
        success: true,
        message: "User created successfully",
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

export const getUsers = async (queryParams: {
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
      queryParams.sortBy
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
      success: {
        success: true,
        message: "Users fetched successfully!",
        data: users,
        pagination: createPagination,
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

export const updateProfile = async ({
  user,
  body,
}: {
  user: mongoose.HydratedDocument<IUser>
  body: UserUpdateInput
}) => {
  // Validation without NID for update
  const validData = userUpdateZ.safeParse(body)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  try {
    // Merge only allowed fields into user
    Object.assign(user, validData.data)

    const docs = await user.save()

    return {
      success: {
        success: true,
        message: "User profile updated successfully!",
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

export const deleteUsers = async (_id: string) => {
  // Validate ID
  const idValidation = mongoIdZ.safeParse({ _id: _id })
  if (!idValidation.success) {
    return { error: schemaValidationError(idValidation.error, "Invalid ID") }
  }

  try {
    const data = await User.findById(idValidation.data._id)

    if (!data) {
      return {
        error: {
          message: `User not found with provided ID!`,
        },
      }
    }

    // Delete user
    // await data.deleteOne()

    // Response
    return {
      success: {
        success: true,
        message: `User deleted successfully!`,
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

export const login = async (body: {
  email: string
  phone: string
  password: string
}) => {
  // Safe Parse for better error handling
  const validData = loginZ.safeParse(body)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  // Destructure Body
  const { email, phone, password } = validData.data

  try {
    // Check if admin exists
    const admin = await User.findOne({
      $or: [{ email }, { phone }],
    }).select("password email role")

    if (!admin) {
      return {
        error: {
          message: "Invalid credentials",
          fields: [
            {
              name: "email",
              message: "admin not found with this email or phone",
            },
          ],
        },
      }
    }

    // Validate password
    if (!(await admin.matchPassword(password))) {
      return {
        error: {
          message: "Invalid credentials",
          fields: [
            {
              name: "password",
              message: "Password is incorrect",
            },
          ],
        },
      }
    }

    // Generate access token
    const accessToken = await generateAccessToken({ user: admin })

    // Response
    return {
      success: {
        success: true,
        message: "Login successfully!",
        accessToken,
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

export const changePassword = async ({
  user,
  body,
}: {
  user: mongoose.HydratedDocument<IUser>
  body: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }
}) => {
  // Validate body
  const validData = changePasswordZ.safeParse(body)
  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  const { currentPassword, newPassword, confirmPassword } = validData.data

  if (newPassword !== confirmPassword) {
    return {
      error: {
        message: "New password and confirm password do not match",
        fields: [
          {
            name: "confirmPassword",
            message: "Passwords must match",
          },
        ],
      },
    }
  }

  try {
    // Validate current password
    if (!(await user.matchPassword(currentPassword))) {
      return {
        error: {
          message: "Current password is incorrect",
          fields: [
            {
              name: "currentPassword",
              message: "Current password is incorrect",
            },
          ],
        },
      }
    }

    // Update password
    user.password = newPassword
    await user.save()

    return {
      success: {
        success: true,
        message: "Password changed successfully",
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

export const forgotPassword = async (email: string) => {
  const validData = forgotPasswordZ.safeParse({ email })
  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  try {
    const data = await User.findOne({ email: validData.data.email })

    if (!data) {
      return {
        error: {
          message: "User not found with this email",
          fields: [
            {
              name: "email",
              message: "User not found with this email",
            },
          ],
        },
      }
    }

    // Generate reset token
    const resetToken = data.generateResetPasswordToken()

    // Save the reset token and expire time
    await data.save()

    // Generate URL
    const resetUrl = `${process.env.DOMAIN}/auth/reset-password/${resetToken}`

    // Send Email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your Account Details",
      text: `Hello ${data.name},\n\nClick the link below to reset your password:\n\n${resetUrl}\n\nIf you didn't request this, please ignore this email. This token will expire in 30 minutes.\n\nBest regards,\n${data.name}`,
    }

    await transporter.sendMail(mailOptions)

    return {
      success: {
        success: true,
        message: "Password reset link sent successfully.",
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

export const resetPassword = async ({
  password,
  resetToken,
}: {
  password: string
  resetToken: string
}) => {
  const validData = passwordResetZ.safeParse({ password })
  const tokenValidation = resetTokenZ.safeParse({ resetToken })

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  if (!tokenValidation.success) {
    return {
      error: {
        msg: "Token Validation error",
        fields: tokenValidation.error.issues.map((issue) => ({
          name: String(issue.path[0]),
          message: issue.message,
        })),
      },
    }
  }

  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex")

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    })

    if (!user) {
      return {
        error: {
          message: "Invalid or expired reset token",
        },
      }
    }

    user.password = password
    user.passwordResetToken = null
    user.passwordResetExpires = null

    await user.save()

    return {
      success: {
        success: true,
        message: "Password reset successfully",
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
