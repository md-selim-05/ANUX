import Image from "next/image";
import { CircleDollarSign, CirclePlus, Gift, Package, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const products = [
    { image: "/timeTravel.jpg", title: "Time Travel Ticket", description: "For Daily Coding Challenge", cost: "70" },
    { image: "/anux-premium.svg", title: "30 Day Premium Subscription", description: "Premium", cost: "6000" },
    { image: "/anux-tshirt.svg", title: "ANUX T-Shirt", description: "Redeem your high quality T-shirt", cost: "7200" },
    { image: "/anux-cap.svg", title: "ANUX Cap", description: "Comes in black and white", cost: "6500" },
];

export default function Page() {
    return (
        <main className="learning-shell min-h-screen px-5 pb-16 sm:px-8">
            <section className="mx-auto max-w-6xl">
                <div className="flex justify-end">
                    <div className="flex items-center gap-2 rounded-b-xl border border-t-0 border-white/10 bg-[#171126] px-5 py-3 text-sm text-neutral-300">
                        Your Points: <span className="font-semibold text-emerald-300">1362</span>
                        <CircleDollarSign className="h-5 w-5 text-emerald-300" />
                    </div>
                </div>
                <header className="flex flex-col items-center py-16 text-center">
                    <Image src="/anux-logo.svg" alt="ANUX" width={80} height={80} />
                    <h1 className="mt-4 text-3xl font-semibold text-white">ANUX Store</h1>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-neutral-400">
                        Shop in our store or redeem products with your ANUX credits.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <Button variant="outline" className="rounded-xl border-white/10 bg-white/[0.03]">
                            <Gift /> Redeem
                        </Button>
                        <Button variant="outline" className="rounded-xl border-white/10 bg-white/[0.03]">
                            <CirclePlus /> Earn ANUX Credits
                        </Button>
                        <Button variant="outline" className="rounded-xl border-white/10 bg-white/[0.03]">
                            <Star /> Premium
                        </Button>
                        <Button variant="outline" className="rounded-xl border-white/10 bg-white/[0.03]">
                            <Package /> View Orders
                        </Button>
                    </div>
                </header>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {products.map((product) => (
                        <article key={product.title} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#171126] shadow-[0_16px_48px_rgba(0,0,0,0.2)]">
                            <div className="relative aspect-[4/3] overflow-hidden bg-[#100b19]">
                                <Image
                                    src={product.image}
                                    alt={product.title}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover"
                                />
                            </div>
                            <div className="flex min-h-[92px] items-center justify-between gap-3 p-4">
                                <div className="min-w-0">
                                    <h2 className="truncate text-sm font-semibold text-neutral-100">{product.title}</h2>
                                    <p className="mt-1 text-xs text-neutral-400">{product.description}</p>
                                </div>
                                <Button className="shrink-0 bg-emerald-700 font-semibold text-white hover:bg-emerald-600">
                                    {product.cost} <CircleDollarSign className="ml-1 h-4 w-4" />
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
}
