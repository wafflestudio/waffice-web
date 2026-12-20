import Image from "next/image"
import Link from "next/link"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function RegistrationHeader({ complete = false }: { complete?: boolean }) {
	return (
		<header className="flex h-14 items-center justify-between border-b border-black-150 px-5 md:absolute md:top-[30px] md:left-[30px] md:h-5 md:border-0 md:px-0">
			<Link href="/" aria-label="WAFFICE 홈">
				<Image
					src="/registration/logo.svg"
					width={93}
					height={20}
					alt="WAFFICE"
					className="hidden md:block"
				/>
				<Image
					src={complete ? "/registration/logo-complete.svg" : "/registration/logo-mobile.svg"}
					width={93}
					height={20}
					alt="WAFFICE"
					className="md:hidden"
				/>
			</Link>
			<DropdownMenu>
				<DropdownMenuTrigger aria-label="메뉴" className="md:hidden py-2 pl-3">
					<Image src="/registration/menu.svg" width={20} height={20} alt="" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuItem asChild>
						<Link href="/">대시보드</Link>
					</DropdownMenuItem>
					<DropdownMenuItem asChild>
						<Link href="/activities">내 활동 이력 보기</Link>
					</DropdownMenuItem>
					<DropdownMenuItem asChild>
						<Link href="/mypage">마이페이지</Link>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</header>
	)
}
