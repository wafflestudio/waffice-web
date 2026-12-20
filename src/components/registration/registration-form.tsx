"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
import Link from "next/link"
import { type ReactNode, useEffect, useId, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useAuth } from "@/components/providers/auth-provider"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { GraduationStatus, UserDetail } from "@/types"
import { PaymentDetails } from "./payment-details"
import { RegistrationHeader } from "./registration-header"
import { SignatureField, SignaturePreview } from "./signature-field"

const statuses = [
	"학부생",
	"대학원생",
	"휴학생",
	"졸업생",
] as const satisfies readonly GraduationStatus[]
const paymentError = "회비 입금 체크박스를 누르셔야 제출이 완료됩니다."
const schema = z.object({
	affiliation: z.string().trim(),
	status: z.enum(statuses, { error: "학적 상태를 선택해주세요." }),
	paid: z.boolean().refine(Boolean, paymentError),
})
type Registration = z.infer<typeof schema>

interface PanelProps {
	title: string
	open: boolean
	onToggle: () => void
	children: ReactNode
}
function Panel({ title, open, onToggle, children }: PanelProps) {
	const id = useId()
	return (
		<section className="rounded-[15px] bg-black-100">
			<h2>
				<button
					type="button"
					aria-expanded={open}
					aria-controls={id}
					onClick={onToggle}
					className="flex w-full items-center justify-between p-5 text-[17px] font-semibold leading-6 tracking-[-0.02em]"
				>
					{title}
					<Image
						src={open ? "/registration/chevron-up.svg" : "/registration/chevron-down.svg"}
						width={24}
						height={24}
						alt=""
					/>
				</button>
			</h2>
			<div id={id} hidden={!open} className="px-5 pt-[10px] pb-5">
				{children}
			</div>
		</section>
	)
}

function Summary({ user, details }: { user: UserDetail; details: Registration }) {
	const rows = [
		["이름", user.name],
		["학번", user.student_id],
		["기수", user.generation ? `${user.generation.replace(/기$/, "")}기` : null],
		["소속", details.affiliation || user.department],
		["학적 상태", details.status],
	]
	return (
		<dl className="grid gap-y-5 pb-[10px] text-sm tracking-normal sm:px-5">
			{rows.map(([label, value]) => (
				<div key={label} className="flex justify-between gap-4">
					<dt className="shrink-0 text-black-700">{label}</dt>
					<dd className="text-right font-dot font-medium break-all">{value || "—"}</dd>
				</div>
			))}
		</dl>
	)
}

type Step = "info" | "signature" | "payment"
const guides = {
	info: ["회원 등록에 필요한 정보를 입력해주세요."],
	signature: [
		"동아리방 이용을 위해 서명을 등록해주실 수 있나요?",
		"서명은 운영진만 열람 가능하며, 학생회관 동아리방 이용 증빙 용도로 사용됩니다.",
	],
	payment: ["이번 학기 회비를 납부해 주세요.", "아래는 예시 계좌입니다. 실제로 입금하지 마세요."],
}

export function RegistrationForm() {
	const { user } = useAuth()
	const nameId = useId()
	const affiliationId = useId()
	const [step, setStep] = useState<Step>("info")
	const [open, setOpen] = useState<Step[]>(["info"])
	const [signature, setSignature] = useState<HTMLCanvasElement | null>(null)
	const [submitted, setSubmitted] = useState<Registration | null>(null)
	const [message, setMessage] = useState("")
	const { register, watch, setValue, handleSubmit } = useForm<Registration>({
		resolver: zodResolver(schema),
		defaultValues: { affiliation: user?.affiliation ?? "", paid: false },
		shouldFocusError: false,
	})
	const status = watch("status")
	const paid = watch("paid")
	const undergraduate = status === "학부생"
	const current = open[0] ?? step
	const number = current === "info" ? 1 : current === "payment" && undergraduate ? 3 : 2
	const [guide, description] = guides[current]

	useEffect(() => {
		if (!message) return
		const timer = window.setTimeout(() => setMessage(""), 3000)
		return () => window.clearTimeout(timer)
	}, [message])

	if (!user) return null

	function advance(next: Step) {
		setStep(next)
		setOpen([next])
		setMessage("")
		window.scrollTo(0, 0)
	}

	function panelProps(key: Step) {
		return {
			open: open.includes(key),
			onToggle: () =>
				setOpen((current) =>
					current.includes(key)
						? current.filter((item) => item !== key)
						: submitted
							? [...current, key]
							: [key],
				),
		}
	}

	return (
		<div
			lang="ko"
			className="min-h-dvh bg-white text-sm leading-5 tracking-[-0.02em] text-[#1a1a1a]"
		>
			<RegistrationHeader complete={!!submitted} />
			<div
				className={cn(
					"mx-auto w-full max-w-[480px] px-5 pt-6 pb-6 md:pt-10",
					submitted && "md:max-w-[481px] md:pt-[79.5px] md:relative md:left-[0.5px]",
				)}
			>
				<h1
					className={cn(
						"mb-6 font-semibold tracking-[-0.02em] md:mb-10 md:text-[24px] md:leading-[34px]",
						submitted
							? "text-[24px] leading-[34px] max-md:translate-y-px"
							: "text-[20px] leading-7 md:translate-y-px",
					)}
				>
					27-1학기 활동회원 등록
				</h1>
				{submitted ? (
					<div className="mb-[30px]">
						<p
							className="font-dot text-[15px] leading-[18px] tracking-normal font-medium"
							aria-live="polite"
						>
							이번 학기 활동회원 등록 신청이 완료되었어요.
						</p>
						<div className="mt-[15px] flex gap-[10px]">
							{[
								["/activities", "내 활동 이력 보기"],
								["/", "대시보드로 이동"],
							].map(([href, label]) => (
								<ActionButton
									asChild
									key={href}
									className="h-[42px] flex-1 bg-[#1a1a1a] px-1 font-dot text-sm tracking-[-0.02em] font-medium hover:bg-black-700"
								>
									<Link href={href}>{label}</Link>
								</ActionButton>
							))}
						</div>
					</div>
				) : (
					<div
						aria-live="polite"
						className={cn("mb-5 flex gap-2", current === "info" && "items-center max-md:mt-[30px]")}
					>
						<span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-black-100 text-[13px] font-semibold text-black-500">
							{number}
						</span>
						<div>
							<p className="font-dot text-[15px] leading-[18px] tracking-normal font-medium">
								{guide}
							</p>
							{description && (
								<p className="mt-[6px] translate-y-px text-[13px] leading-[18px] tracking-[-0.02em] text-black-500">
									{description}
								</p>
							)}
						</div>
					</div>
				)}
				<form
					noValidate
					onSubmit={handleSubmit(
						(details) => {
							if (!open.includes("payment") || submitted) return
							setSubmitted(details)
							setOpen(["info", "payment"])
							setMessage("")
							window.scrollTo(0, 0)
						},
						(errors) => {
							if (open.includes("payment")) {
								setOpen(["payment"])
								setMessage(errors.paid?.message ?? paymentError)
							}
						},
					)}
				>
					<div className={cn("flex flex-col gap-5 md:gap-[15px]", submitted && "gap-[15px]")}>
						<Panel title="내 정보" {...panelProps("info")}>
							{submitted ? (
								<Summary user={user} details={submitted} />
							) : (
								<div className="flex flex-col gap-5 sm:px-5 [&_label]:flex [&_label]:flex-col [&_label]:gap-[6px] [&_label]:font-dot [&_label]:font-medium">
									<label htmlFor={nameId}>
										이름
										<Input
											id={nameId}
											value={user.name}
											readOnly
											className="h-10 rounded-[5px] border-black-300 px-[15px] font-sans text-sm font-normal shadow-none"
										/>
									</label>
									<label htmlFor={affiliationId}>
										소속
										<Input
											id={affiliationId}
											{...register("affiliation")}
											placeholder="소속(직장)이 있으신 경우 작성해주세요."
											className="h-10 rounded-[5px] border-black-300 bg-white px-[15px] font-sans text-sm font-normal shadow-none placeholder:text-black-500"
										/>
									</label>
									<label>
										학적 상태
										<span className="relative">
											<select
												defaultValue=""
												className={cn(
													"h-10 w-full appearance-none rounded-[5px] border border-black-300 bg-white px-[15px] font-sans text-[15px] font-normal tracking-normal",
													!status && "text-black-500",
												)}
												{...register("status", {
													onChange: (event) => {
														setValue("paid", false)
														setSignature(null)
														advance(event.target.value === "학부생" ? "signature" : "payment")
													},
												})}
											>
												<option value="" disabled>
													선택
												</option>
												{statuses.map((option) => (
													<option key={option} className="text-black-900">
														{option}
													</option>
												))}
											</select>
											<Image
												src="/registration/chevron-down.svg"
												alt=""
												width={24}
												height={24}
												className="pointer-events-none absolute top-2 right-4"
											/>
										</span>
									</label>
								</div>
							)}
						</Panel>
						{undergraduate && (
							<Panel title="서명 등록" {...panelProps("signature")}>
								{submitted ? (
									<SignaturePreview value={signature} />
								) : (
									<SignatureField
										value={signature}
										onChange={setSignature}
										notify={setMessage}
										onContinue={(skip) => {
											if (skip) setSignature(null)
											advance("payment")
										}}
									/>
								)}
							</Panel>
						)}
						{step === "payment" && (
							<Panel title="회비 납부" {...panelProps("payment")}>
								<PaymentDetails name={user.name} complete={!!submitted} notify={setMessage} />
								{!submitted && (
									<label className="mt-[10px] flex cursor-pointer items-center gap-2 text-black-700 sm:mt-5 sm:mb-[10px]">
										<input
											type="checkbox"
											{...register("paid", { onChange: () => setMessage("") })}
											className="size-4 shrink-0 appearance-none rounded-[3px] border border-black-500 bg-white checked:border-0 checked:bg-[url('/registration/checked.svg')]"
										/>
										위 입금자명으로 회비를 입금했습니다
									</label>
								)}
							</Panel>
						)}
					</div>
					{step === "payment" && !submitted && open.includes("payment") && (
						<ActionButton
							type="submit"
							className={cn(
								"mt-5 w-full tracking-normal",
								!paid && "opacity-50 hover:bg-peach-300",
							)}
						>
							제출하기
						</ActionButton>
					)}
				</form>
				{submitted && (
					<p className="mt-[15px] text-black-500">
						궁금한 점은 운영진에게 문의해 주세요.{" "}
						<a className="underline max-md:block" href="mailto:master@wafflestudio.com">
							master@wafflestudio.com
						</a>
					</p>
				)}
				<p className="mt-5 text-xs text-black-600">
					미리보기 · 입력한 정보와 서명은 서버에 저장되지 않습니다.
				</p>
			</div>
			{message && (
				<div
					role="alert"
					className="fixed top-[61px] left-1/2 z-[100] flex min-h-[42px] w-max max-w-[95vw] min-w-[min(365px,95vw)] justify-center -translate-x-1/2 items-center gap-[15px] rounded-[10px] bg-black-700 px-4 py-2 font-medium text-white sm:px-[30px]"
				>
					<Image src="/registration/alert.svg" width={20} height={20} alt="" />
					{message}
				</div>
			)}
		</div>
	)
}
