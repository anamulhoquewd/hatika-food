import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { resetPasswordZ } from "@/validations";
import api from "@/axios/intercepter";

const useReset = () => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const key = usePathname().split("/").pop() as string;

  const form = useForm<z.infer<typeof resetPasswordZ>>({
    resolver: zodResolver(resetPasswordZ),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof resetPasswordZ>) => {
    setIsLoading(true);

    try {
      const response = await api.patch(`/users/reset-password/${key}`, {
        password: data.newPassword,
      });

      if (!response.data.success) {
        throw new Error(response.data?.error?.message || "Reset failed");
      }

      setIsSuccess(true);

      setTimeout(() => {
        router.push("/auth/sign-in");
      }, 3000);
    } catch (error: any) {
      const res = error.response.data;

      form.setError("newPassword", {
        message: res.error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    form,
    onSubmit,
    isLoading,
    isSuccess,
  };
};

export default useReset;