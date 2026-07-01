"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { branding } from "@/config/branding"
import { runtimeConfig } from "@/config/runtime"
import { useAuth } from "@/lib/auth-context"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

const loginSchema = z.object({
  name: z.string().min(1, "Nome obrigatório"),
  email: z.string().email("Informe um e-mail válido"),
})

type LoginValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { login, user, loading } = useAuth()
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  })

  useEffect(() => {
    if (!runtimeConfig.authEnabled) {
      router.replace("/dashboard")
      return
    }

    if (!loading && user) {
      router.replace("/dashboard")
    }
  }, [loading, router, user])

  if (loading || !runtimeConfig.authEnabled) {
    return null
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.18),transparent_28%),linear-gradient(135deg,#f8fafc,#e2e8f0)] px-4">
      <Card className="w-full max-w-md border-white/60 bg-white/80 shadow-2xl backdrop-blur">
        <CardHeader className="space-y-3">
          <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
            MG
          </div>
          <div>
            <CardTitle className="text-2xl">{branding.name}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{branding.slogan}</p>
          </div>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            noValidate
            onSubmit={form.handleSubmit((values) => {
              login(values)
            })}
          >
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                className="mt-2"
                {...form.register("name")}
              />
              {form.formState.errors.name ? (
                <p className="mt-2 text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                className="mt-2"
                {...form.register("email")}
              />
              {form.formState.errors.email ? (
                <p className="mt-2 text-sm text-destructive">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" className="w-full">
              Entrar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
