"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { useAuth } from "@/components/providers/auth-provider"
import { RegistrationHeader } from "@/components/registration/registration-header"
import { registrationPreviewEnabled } from "@/lib/registration-preview"
import { cn } from "@/lib/utils"
import { Lnb } from "./lnb"

interface MainLayoutProps {
	children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
	const { user, isLoading } = useAuth()
	const router = useRouter()
	const pathname = usePathname()

	useEffect(() => {
		if (!isLoading && !user) {
			router.replace(`/login?next=${encodeURIComponent(pathname)}`)
		}
	}, [isLoading, pathname, router, user])

	if (isLoading || !user) {
		return null
	}

	if (pathname === "/registration" || pathname === "/registration/") return <main>{children}</main>

	const previewDashboard = registrationPreviewEnabled && pathname === "/"
	return (
		<div
			className={cn(
				"flex h-screen overflow-hidden bg-white",
				previewDashboard && "max-md:[&>aside]:hidden md:[&>aside]:[zoom:0.9]",
			)}
		>
			<Lnb />
			<main
				className={cn(
					"min-w-0 flex-1 overflow-auto bg-white",
					previewDashboard && "md:bg-black-100",
				)}
			>
				{previewDashboard && (
					<div className="md:hidden">
						<RegistrationHeader />
					</div>
				)}
				<div
					className={cn(
						"flex min-h-full flex-col w-full px-[40px] py-[30px]",
						previewDashboard && "max-md:p-0 md:pt-8 md:pb-10",
					)}
				>
					{children}
				</div>
			</main>
		</div>
	)
}
