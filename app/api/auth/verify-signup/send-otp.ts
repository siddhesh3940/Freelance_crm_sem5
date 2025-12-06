export function sendOTP(email: string, otp: string) {
  console.log(`Sending OTP ${otp} to ${email}`)
  return Promise.resolve()
}