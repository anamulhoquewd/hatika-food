import api from "@/axios/intercepter"
import { ISignIn, signInZ } from "@/validations"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const useLogin = () => {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<ISignIn>({
    resolver: zodResolver(signInZ),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = async (data: z.infer<typeof signInZ>) => {
    // Start loading
    setIsLoading(true)

    try {
      // Send login request
      const response = await api.post(`/users/log-in`, {
        ...(data.email.includes("@")
          ? { email: data.email }
          : { phone: data.email }),
        password: data.password,
      })



      if (!response.data.success) {
        throw new Error(response.data?.error?.message || "Login failed")
      }

      // Clear form
      form.reset({
        email: "",
        password: "",
      })

      // Redirect to home page
      toast(response.data?.success?.message || "Login successful!")
      router.push("/admin/orders")
    } catch (error: any) {
      // Set form errors
      if (error.response && error.response.data) {
        const res = error.response.data

        if (res.fields) {
          // Set form errors
          res.fields.forEach((field: { name: string; message: string }) => {
            form.setError(field.name as "email" | "password", {
              message: field.message,
            })
          })
        }
      }
    } finally {
      // Stop loading
      setIsLoading(false)
    }
  }

  return { form, onSubmit, isLoading }
}

export default useLogin
