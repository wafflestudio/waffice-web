// 개발 사이트도 정적 빌드에서는 NODE_ENV가 production이다.
export const registrationPreviewEnabled =
	process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_REGISTRATION_PREVIEW === "true"
