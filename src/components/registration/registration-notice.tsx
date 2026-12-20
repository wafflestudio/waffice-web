"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ActionButton } from "@/components/ui/action-button"

export function RegistrationNotice() {
	const [dismissed, setDismissed] = useState(false)
	if (dismissed) return null

	return (
		<aside
			aria-label="공지"
			className="flex min-h-[54px] items-center gap-2 rounded-[10px] bg-black-150 px-3 py-[7px] sm:px-5 xl:grid xl:grid-cols-[1fr_auto_1fr]"
		>
			<div className="col-start-2 flex flex-1 items-center gap-2 sm:gap-3">
				<Image
					src="/registration/notice.svg"
					width={40}
					height={40}
					alt=""
					className="hidden sm:block"
				/>
				<div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
					<span className="text-sm font-semibold leading-[1.2] sm:text-lg">
						27-1 학기 활동회원 등록
					</span>
					<span className="text-xs text-black-700 sm:text-sm">마감 3/7(일)</span>
				</div>
			</div>
			<div className="flex items-center gap-[10px] justify-self-end">
				<ActionButton
					asChild
					size="inline"
					variant="tertiary"
					className="h-9 rounded-[5px] px-3 sm:px-4"
				>
					<Link href="/registration">등록하기</Link>
				</ActionButton>
				<button type="button" aria-label="공지 닫기" onClick={() => setDismissed(true)}>
					<Image src="/registration/dismiss.svg" width={24} height={24} alt="" />
				</button>
			</div>
		</aside>
	)
}
