import axios from "axios"
import type { Context } from "hono"
import { deleteCookie } from "hono/cookie"
import { User } from "../models/user.model"
import { userService } from "../srevices"
import { setAuthCookie } from "../utils/utility"
import { authenticationError, badRequestError, serverError } from "./../errors"

export const register = async (c: Context) => {
  const body = await c.req.json()

  const response = await userService.register(body)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 201)
}

// Get all users
export const getUsers = async (c: Context) => {
  const page = parseInt(c.req.query("page") as string, 10) || 1
  const limit = parseInt(c.req.query("limit") as string, 10) || 10
  const sortBy = c.req.query("sortBy") as string
  const sortType = c.req.query("sortType") as string
  const search = c.req.query("search") as string

  const response = await userService.getUsers({
    page,
    limit,
    sortBy,
    sortType,
    search,
  })

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// Get Me
export const getMe = async (c: Context) => {
  try {
    // Get user from auth token
    const me = c.get("user")

    // Check if user is authenticated
    if (!me) {
      return authenticationError(c)
    }

    // Check if avatar is exist
    const avatarUrl = me?.avatar?.url

    if (avatarUrl) {
      try {
        // Check if signed URL is valid
        await axios.get(avatarUrl, {
          headers: { Range: "bytes=0-0" },
        })
      } catch (error: any) {
        throw error
      }
    }

    // Response
    return c.json(
      {
        success: true,
        message: "User fetched successfully",
        data: me,
      },
      200
    )
  } catch (error: any) {
    return c.json(
      {
        success: false,
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
      },
      500
    )
  }
}

// Update profile
export const updateProfile = async (c: Context) => {
  // Get user from auth token
  const user = c.get("user")

  if (!user) {
    return authenticationError(c)
  }

  const body = await c.req.json()

  const response = await userService.updateProfile({ user, body })

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// Delete user by admin
export const deleteUser = async (c: Context) => {
  const _id = c.req.param("_id") as string

  const response = await userService.deleteUsers(_id)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}
// Login admin
export const login = async (c: Context) => {
  const body = await c.req.json()

  const response = await userService.login(body)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  await setAuthCookie(
    c,
    "accessToken",
    response.success.accessToken,
    60 * 60 * 24 * 30
  ) // 30 days

  return c.json(
    {
      success: response.success.success,
      message: response.success.message,
    },
    200
  )
}

// Logout user
export const logout = async (c: Context) => {
  try {
    // remove token from cookie
    deleteCookie(c, "accessToken")
   
    // Response
    return c.json(
      {
        success: true,
        message: "Logout successful",
      },
      200
    )
  } catch (error: any) {
    return c.json(
      {
        success: false,
        message: error.message,
        stack: process.env.NODE_ENV === "production" ? null : error.stack,
      },
      500
    )
  }
}

// Change Password
export const changePassword = async (c: Context) => {
  const body = await c.req.json()

  // Check if user exists. and get email from token
  const { email } = c.get("user")

  const user = await User.findOne({ email }).select("password")

  if (!user) {
    return authenticationError(c)
  }

  const response = await userService.changePassword({
    user,
    body,
  })

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// Forgot Password
export const forgotPassword = async (c: Context) => {
  const { email } = await c.req.json()

  const response = await userService.forgotPassword(email)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// Reset Password
export const resetPassword = async (c: Context) => {
  // Token come from param
  const resetToken = c.req.param("resetToken") as string

  // Password come from body
  const { password } = await c.req.json()

  const response = await userService.resetPassword({
    password,
    resetToken,
  })

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}
