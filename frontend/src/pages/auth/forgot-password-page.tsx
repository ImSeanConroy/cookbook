"use client"

import CardWrapper from "@/components/auth/card-wrapper"
import { AUTH_ROUTES } from "@/routes/common/route-paths"


const ForgotPasswordPage = () => {
  return (
    <CardWrapper
      headerTitle="Forgot your password?"
      headerLabel="Need help accessing your account?"
      backButtonLabel="Remembered your password?"
      backButtonLinkLabel="Back to login"
      backButtonHref={AUTH_ROUTES.LOGIN}
    >
      <div className="space-y-4 text-sm text-muted-foreground">
        <p>
          Password resets are currently managed by your
          system administrator.
        </p>

        <p className="pb-4">
          Please contact your administrator for assistance
          with resetting your password.
        </p>
      </div>
    </CardWrapper>
  )
}


export default ForgotPasswordPage
