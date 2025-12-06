'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { User, Bell, CreditCard, Shield } from 'lucide-react'

export default function SettingsPage() {
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [notifications, setNotifications] = useState({
    invoices: true,
    deadlines: true,
    reports: false
  })

  const saveProfile = () => {
    alert('Profile saved successfully!')
  }

  const saveNotifications = () => {
    alert('Notification preferences saved!')
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Profile Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={profile.name}
                onChange={(e) => setProfile({...profile, name: e.target.value})}
                className="border rounded-md px-3 py-2"
              />
              <input
                type="email"
                placeholder="Email"
                value={profile.email}
                onChange={(e) => setProfile({...profile, email: e.target.value})}
                className="border rounded-md px-3 py-2"
              />
            </div>
            <Button onClick={saveProfile}>Save Changes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="flex items-center">
                <input 
                  type="checkbox" 
                  className="mr-2" 
                  checked={notifications.invoices}
                  onChange={(e) => setNotifications({...notifications, invoices: e.target.checked})}
                />
                Email notifications for new invoices
              </label>
              <label className="flex items-center">
                <input 
                  type="checkbox" 
                  className="mr-2" 
                  checked={notifications.deadlines}
                  onChange={(e) => setNotifications({...notifications, deadlines: e.target.checked})}
                />
                Project deadline reminders
              </label>
              <label className="flex items-center">
                <input 
                  type="checkbox" 
                  className="mr-2" 
                  checked={notifications.reports}
                  onChange={(e) => setNotifications({...notifications, reports: e.target.checked})}
                />
                Weekly summary reports
              </label>
            </div>
            <Button onClick={saveNotifications} className="mt-4">Save Preferences</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Billing & Subscription
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">You're on the Free plan</p>
            <Button variant="outline" onClick={() => alert('Upgrade functionality coming soon!')}>Upgrade to Pro</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}