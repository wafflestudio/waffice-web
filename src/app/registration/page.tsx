import "@fontsource-variable/42dot-sans"
import { notFound } from "next/navigation"
import { RegistrationForm } from "@/components/registration/registration-form"
import { registrationPreviewEnabled } from "@/lib/registration-preview"

export default function RegistrationPage() {
	// 학기 신청 API 연결 전까지 예시 계좌와 제출 화면을 운영 환경에 노출하지 않는다.
	if (!registrationPreviewEnabled) notFound()
	return <RegistrationForm />
}
