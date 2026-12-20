import * as Dialog from "@radix-ui/react-dialog"
import Image from "next/image"
import { type PointerEvent, useCallback, useLayoutEffect, useRef, useState } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { cn } from "@/lib/utils"

interface SignatureProps {
	value: HTMLCanvasElement | null
	onChange: (value: HTMLCanvasElement | null) => void
	onContinue: (skip: boolean) => void
	notify: (message: string) => void
}

// 일반 화면과 확대 창이 같은 좌표계의 서명 사본을 공유한다.
function snapshot(source: HTMLCanvasElement | ImageBitmap) {
	const result = document.createElement("canvas")
	result.width = 800
	result.height = 400
	const scale = Math.min(800 / source.width, 400 / source.height)
	const width = source.width * scale
	const height = source.height * scale
	result.getContext("2d")?.drawImage(source, (800 - width) / 2, (400 - height) / 2, width, height)
	return result
}

export function SignaturePreview({ value }: Pick<SignatureProps, "value">) {
	const ref = useRef<HTMLCanvasElement>(null)
	useLayoutEffect(() => {
		if (value) ref.current?.getContext("2d")?.drawImage(value, 0, 0)
	}, [value])
	return value ? (
		<canvas
			ref={ref}
			width={800}
			height={400}
			className="w-full rounded bg-white"
			aria-label="등록한 서명"
		/>
	) : (
		<p>다음에 하기</p>
	)
}

export function SignatureField({ value, onChange, onContinue, notify }: SignatureProps) {
	const [expanded, setExpanded] = useState(false)
	const [drawing, setDrawing] = useState(false)
	const [uploading, setUploading] = useState(false)
	const previous = useRef<HTMLCanvasElement | null>(null)
	const input = useRef<HTMLInputElement>(null)
	const pointer = useRef<number | null>(null)

	// 확대 시 포털 안에 새 캔버스가 마운트된 뒤 기존 획을 복원한다.
	const restore = useCallback(
		(pad: HTMLCanvasElement | null) => {
			const ctx = pad?.getContext("2d")
			ctx?.clearRect(0, 0, 800, 400)
			if (value) ctx?.drawImage(value, 0, 0)
		},
		[value],
	)

	function finish(event: PointerEvent<HTMLCanvasElement>) {
		if (pointer.current !== event.pointerId) return
		pointer.current = null
		setDrawing(false)
		onChange(snapshot(event.currentTarget))
	}

	function draw(event: PointerEvent<HTMLCanvasElement>) {
		const pad = event.currentTarget
		const ctx = pad.getContext("2d")
		if (!ctx || !event.isPrimary || uploading || !(event.buttons & 1)) return
		const rect = pad.getBoundingClientRect()
		const x = ((event.clientX - rect.left) * pad.width) / rect.width
		const y = ((event.clientY - rect.top) * pad.height) / rect.height
		if (event.type === "pointerdown" || pointer.current === null) {
			pointer.current = event.pointerId
			pad.setPointerCapture(event.pointerId)
			setDrawing(true)
			ctx.beginPath()
			ctx.lineWidth = expanded ? 3 : 6
			ctx.lineCap = "round"
			ctx.lineJoin = "round"
			ctx.moveTo(x, y)
		}
		if (pointer.current === event.pointerId) {
			ctx.lineTo(x, y)
			ctx.stroke()
		}
	}

	async function upload(file: File) {
		if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 5 * 1024 * 1024) {
			notify("5MB 이하의 PNG 또는 JPG 파일을 선택해주세요.")
			return
		}
		setUploading(true)
		try {
			const bitmap = await createImageBitmap(file)
			onChange(snapshot(bitmap))
			bitmap.close()
		} catch {
			notify("서명 이미지를 읽을 수 없습니다.")
		} finally {
			setUploading(false)
		}
	}

	function proceed(skip: boolean) {
		if (value) previous.current = value
		onContinue(skip)
		setExpanded(false)
	}

	const editor = (
		<div className="flex flex-col gap-[30px]">
			<div className="flex flex-col gap-2">
				<div className="relative rounded bg-white">
					<canvas
						ref={restore}
						width={800}
						height={400}
						aria-label="서명 입력 영역"
						className={cn(
							"block w-full cursor-crosshair touch-none",
							expanded ? "h-[min(400px,55dvh)]" : "h-[200px]",
						)}
						onPointerDown={draw}
						onPointerMove={draw}
						onPointerUp={finish}
						onPointerCancel={finish}
						onLostPointerCapture={finish}
					/>
					{!value && !drawing && (
						<div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1 text-base tracking-normal text-black-500">
							<span className="size-10 rounded-full bg-peach-300/20 p-2 motion-safe:animate-pulse">
								<span className="block size-6 rounded-full bg-peach-300/20" />
							</span>
							<span className="translate-y-[2px]">여기에 서명해 주세요</span>
						</div>
					)}
					<button
						type="button"
						aria-label={expanded ? "서명창 축소" : "서명창 확대"}
						className="absolute right-0 top-0 hidden p-[10px] md:block"
						onClick={() => setExpanded(!expanded)}
					>
						{expanded ? (
							<Image src="/registration/shrink.svg" width={20} height={20} alt="" />
						) : (
							<Image src="/registration/expand.svg" width={16} height={16} alt="" />
						)}
					</button>
					{value && (
						<button
							type="button"
							className="absolute right-[10px] bottom-[10px] flex h-8 items-center gap-2 rounded bg-black/[0.04] px-3 text-sm tracking-normal font-medium"
							onClick={() => {
								previous.current = value
								onChange(null)
							}}
						>
							<Image src="/registration/reset.svg" width={14} height={14} alt="" />
							다시 쓰기
						</button>
					)}
				</div>
				<div className="flex justify-end gap-2">
					<input
						ref={input}
						type="file"
						accept="image/png,image/jpeg"
						hidden
						aria-label="서명 이미지 선택"
						onChange={(event) => {
							const file = event.target.files?.[0]
							if (file) void upload(file)
							event.target.value = ""
						}}
					/>
					<ActionButton
						type="button"
						variant="tertiary"
						disabled={uploading}
						className="h-8 w-[116px] px-1 py-0 text-sm tracking-normal text-[#1e1e1e] font-medium"
						onClick={() => input.current?.click()}
					>
						서명 업로드
					</ActionButton>
					<ActionButton
						type="button"
						variant="tertiary"
						disabled={uploading}
						className="h-8 w-[116px] px-1 py-0 text-sm tracking-normal text-[#1e1e1e] font-medium"
						onClick={() => {
							if (previous.current) onChange(previous.current)
							else notify("이번 미리보기에서 저장한 서명이 없습니다.")
						}}
					>
						이전 서명 재사용
					</ActionButton>
				</div>
			</div>
			<div className="flex justify-end gap-[10px]">
				<ActionButton
					type="button"
					className="w-[121px] bg-black/[0.04] px-2 tracking-normal text-black-700 hover:bg-black-300"
					disabled={uploading}
					onClick={() => proceed(true)}
				>
					다음에 하기
				</ActionButton>
				<ActionButton
					type="button"
					disabled={!value || uploading}
					className={cn("px-2 tracking-normal", expanded ? "w-[121px]" : "flex-1")}
					onClick={() => proceed(false)}
				>
					등록 완료
				</ActionButton>
			</div>
		</div>
	)

	if (!expanded) return editor
	return (
		<Dialog.Root open onOpenChange={setExpanded}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-40" />
				<Dialog.Content
					aria-describedby={undefined}
					className="fixed top-1/2 left-1/2 z-50 max-h-[95dvh] w-[min(840px,95vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[15px] bg-black-100 p-5 shadow-[0_0_10px_0_#0002]"
				>
					<div className="mb-[30px] flex items-center justify-between">
						<Dialog.Title className="text-[17px] leading-6 tracking-[-0.02em] font-semibold text-[#1a1a1a]">
							서명 등록
						</Dialog.Title>
						<Dialog.Close aria-label="서명창 닫기">
							<Image src="/registration/close.svg" width={24} height={24} alt="" />
						</Dialog.Close>
					</div>
					{editor}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}
