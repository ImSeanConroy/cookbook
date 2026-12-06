"use client"

import ChangePasswordForm from "@/components/settings/forms/change-password-form"
import SettingsHeader from "@/components/settings/settings-header"

const SecuritySettingsTab = () => {

  return (
    <>
      <SettingsHeader
        title="Change password"
        description="Update your password for improved account security."
      />
      <div className="space-y-3 rounded-lg border border-muted-foreground/40 p-3">
        <div className="space-y-2">
          <ChangePasswordForm />
        </div>
      </div></>

  )
}

export default SecuritySettingsTab
