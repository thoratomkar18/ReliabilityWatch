import { motion } from "framer-motion";
import { cn } from "../lib/utils";
import Skeleton from "./Skeleton";

const MetricCard = ({ title, value, subtext, context, icon: Icon, isLoading }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            whileHover={!isLoading ? { y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5)" } : {}}
            className={cn(
                "relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md",
                !isLoading && "hover:border-white/20 transition-colors"
            )}
        >
            <div className="flex items-center justify-between z-10 relative">
                <div>
                    <p className="text-sm font-medium text-gray-400">{title}</p>
                    {isLoading ? (
                        <>
                            <Skeleton className="mt-2 h-9 w-24" />
                            <Skeleton className="mt-2 h-3 w-16" />
                        </>
                    ) : (
                        <>
                            <h3 className="mt-2 text-3xl font-bold tracking-tight text-white">
                                {value}
                            </h3>
                            {subtext && (
                                <p className="mt-1 text-xs text-gray-500">{subtext}</p>
                            )}
                            {context && (
                                <p className="mt-1 text-xs text-blue-400/70 font-medium">{context}</p>
                            )}
                        </>
                    )}
                </div>
                {isLoading ? (
                    <Skeleton className="h-12 w-12 rounded-full" />
                ) : (
                    Icon && (
                        <div className="rounded-full bg-white/5 p-3 text-primary">
                            <Icon size={24} className="text-blue-400" />
                        </div>
                    )
                )}
            </div>

            {/* Decorative gradient blob */}
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl z-0" />
        </motion.div>
    );
};

export default MetricCard;

