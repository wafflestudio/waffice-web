import Image from "next/image"
import { cn } from "@/lib/utils"

const exampleAccount = "1002-123456789"

interface PaymentDetailsProps {
	name: string
	complete: boolean
	notify: (message: string) => void
}

export function PaymentDetails({ name, complete, notify }: PaymentDetailsProps) {
	async function copyAccount() {
		try {
			await navigator.clipboard.writeText(exampleAccount)
			notify("예시 계좌번호를 복사했습니다.")
		} catch {
			notify("복사하지 못했습니다. 계좌번호를 직접 선택해주세요.")
		}
	}

	return (
		<dl
			className={cn(
				"grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-[10px] rounded-[10px] bg-black/[0.04] px-[10px] py-[15px] text-sm leading-5 font-medium sm:gap-y-0 sm:gap-x-2 sm:px-5 [&>dd]:font-dot [&>dt]:text-black-700 [&>dt]:font-normal [&>dt]:sm:flex [&>dt]:sm:min-h-[42px] [&>dt]:sm:items-center",
				complete && "mb-[10px] text-right [&>dt]:text-left",
			)}
		>
			<dt className="w-[70px] max-[375px]:w-[56px]">회비</dt>
			<dd
				className={cn(
					"flex flex-wrap items-center justify-end gap-2 tracking-normal",
					!complete && "sm:justify-start",
				)}
			>
				30,000원
				{complete && (
					<span className="-my-[1.5px] rounded bg-peach-300/10 px-2 py-[3px] font-sans text-xs leading-[17px] tracking-[-0.02em] text-peach-500">
						입금 확인 대기
					</span>
				)}
			</dd>
			<dt className="max-sm:self-start">입금 계좌</dt>
			<dd
				className={cn("flex items-start gap-1 break-keep text-left", complete && "sm:justify-end")}
			>
				<span className="min-w-0">
					우리은행 <span className="break-normal">{exampleAccount}</span>{" "}
					<span className="max-sm:block">(와플스튜디오)</span>
				</span>
				<button
					type="button"
					className={cn("ml-auto shrink-0 p-1", complete && "sm:hidden")}
					aria-label="예시 계좌번호 복사"
					onClick={copyAccount}
				>
					<Image src="/registration/copy.svg" width={16} height={16} alt="" />
				</button>
			</dd>
			<dt>입금자명</dt>
			<dd className="break-all max-sm:text-right">{name}</dd>
		</dl>
	)
}
