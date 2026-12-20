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
				"grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-[10px] rounded-[10px] bg-black-200 px-[10px] py-[15px] text-sm leading-[1.4] font-medium sm:gap-y-0 sm:px-5 [&>dt]:text-black-700 [&>dt]:font-normal [&>dt]:sm:flex [&>dt]:sm:min-h-[42px] [&>dt]:sm:items-center",
				complete && "text-right [&>dt]:text-left",
			)}
		>
			<dt className="w-[70px]">회비</dt>
			<dd
				className={cn(
					"flex flex-wrap items-center justify-end gap-2",
					!complete && "sm:justify-start",
				)}
			>
				30,000원
				{complete && (
					<span className="rounded bg-peach-300/10 px-2 py-1 text-xs text-peach-500">
						입금 확인 대기
					</span>
				)}
			</dd>
			<dt className="max-sm:self-start">입금 계좌</dt>
			<dd
				className={cn(
					"flex items-start gap-2 break-keep sm:items-center",
					complete && "sm:justify-end",
				)}
			>
				<span>우리은행 {exampleAccount} (와플스튜디오)</span>
				<button
					type="button"
					className={cn("shrink-0 p-1 sm:ml-auto", complete && "sm:hidden")}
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
