'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sparkles, ArrowRight, Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { Logo } from '@/components/logo'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
    const router = useRouter()
    const [step, setStep] = useState<'email' | 'otp'>('email')
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [isLoading, setIsLoading] = useState(false)
    const supabase = createClient()

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email) return
        setIsLoading(true)

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                shouldCreateUser: true, // This enables registration if user doesn't exist
            }
        })

        if (error) {
            alert('エラーが発生しました: ' + error.message)
            setIsLoading(false)
            return
        }

        setIsLoading(false)
        setStep('otp')
    }

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) value = value[0]
        if (!/^\d*$/.test(value)) return

        const newOtp = [...otp]
        newOtp[index] = value
        setOtp(newOtp)

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`)
            nextInput?.focus()
        }
    }

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`)
            prevInput?.focus()
        }
    }

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault()
        const pastedData = e.clipboardData.getData('text').slice(0, 6)
        if (!/^\d+$/.test(pastedData)) return

        const newOtp = [...otp]
        pastedData.split('').forEach((char, i) => {
            if (i < 6) newOtp[i] = char
        })
        setOtp(newOtp)

        // Focus the last filled input or the next empty one
        const nextIndex = Math.min(pastedData.length, 5)
        const nextInput = document.getElementById(`otp-${nextIndex}`)
        nextInput?.focus()
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.some(d => !d)) return
        setIsLoading(true)

        const token = otp.join('')
        const { data, error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'email',
        })

        if (error) {
            alert('ログインに失敗しました: ' + error.message)
            setIsLoading(false)
            return
        }

        // Redirect to dashboard
        router.push('/projects')
    }

    return (
        <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[128px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[128px] pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                {/* Logo Area */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-card border border-border shadow-2xl shadow-primary/20 mb-6">
                        <Logo className="h-8 w-8" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">
                        SOZO Anime Studio
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        AIアニメーション制作管理プラットフォーム
                    </p>
                </div>

                {/* Main Card */}
                <div className="bg-card/40 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden">
                    <div className="p-8">
                        <AnimatePresence mode="wait">
                            {step === 'email' ? (
                                <motion.div
                                    key="email-step"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="mb-6">
                                        <h2 className="text-xl font-semibold text-foreground mb-2">ログイン</h2>
                                        <p className="text-sm text-muted-foreground">
                                            招待されたメールアドレスを入力してください。
                                        </p>
                                    </div>

                                    <form onSubmit={handleEmailSubmit} className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-medium text-muted-foreground ml-1">メールアドレス</label>
                                            <div className="relative group">
                                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                                <Input
                                                    type="email"
                                                    placeholder="name@company.com"
                                                    className="pl-10 bg-background/50 border-border focus:border-primary/50 focus:ring-primary/20 h-11 transition-all"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required
                                                    autoFocus
                                                />
                                            </div>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300"
                                            disabled={isLoading}
                                        >
                                            {isLoading ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <>
                                                    ログインコードを送信
                                                    <ArrowRight className="ml-2 h-4 w-4" />
                                                </>
                                            )}
                                        </Button>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="otp-step"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="mb-6">
                                        <button
                                            onClick={() => setStep('email')}
                                            className="text-xs text-muted-foreground hover:text-foreground flex items-center mb-4 transition-colors"
                                        >
                                            <ArrowLeft className="mr-1 h-3 w-3" />
                                            メールアドレス入力に戻る
                                        </button>
                                        <h2 className="text-xl font-semibold text-foreground mb-2">認証コードを入力</h2>
                                        <p className="text-sm text-muted-foreground">
                                            <span className="text-foreground font-medium">{email}</span> 宛に送信された6桁のコードを入力してください。
                                        </p>
                                    </div>

                                    <form onSubmit={handleLogin} className="space-y-6">
                                        <div className="flex justify-between gap-2">
                                            {otp.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    id={`otp-${index}`}
                                                    type="text"
                                                    maxLength={1}
                                                    value={digit}
                                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                                    onPaste={handlePaste}
                                                    className="w-10 h-12 md:w-12 md:h-14 text-center text-xl font-bold bg-background/50 border border-border rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground"
                                                />
                                            ))}
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300"
                                            disabled={isLoading || otp.some(d => !d)}
                                        >
                                            {isLoading ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <>
                                                    ログイン
                                                    <CheckCircle2 className="ml-2 h-4 w-4" />
                                                </>
                                            )}
                                        </Button>

                                        <div className="text-center">
                                            <button
                                                type="button"
                                                className="text-xs text-muted-foreground hover:text-primary transition-colors"
                                                onClick={() => {
                                                    setIsLoading(true)
                                                    setTimeout(() => setIsLoading(false), 1000)
                                                }}
                                            >
                                                コードが届かない場合は再送信
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Footer / Legal */}
                    <div className="bg-muted/30 border-t border-border p-4 text-center">
                        <p className="text-[10px] text-muted-foreground mb-2">
                            ログインすることで、以下の規約に同意したことになります。
                        </p>
                        <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground">
                            <Link href="/terms" className="hover:text-foreground transition-colors">利用規約</Link>
                            <span className="text-muted-foreground/50">|</span>
                            <Link href="/privacy" className="hover:text-foreground transition-colors">プライバシーポリシー</Link>
                            <span className="text-muted-foreground/50">|</span>
                            <Link href="/company" className="hover:text-foreground transition-colors">運営会社</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
