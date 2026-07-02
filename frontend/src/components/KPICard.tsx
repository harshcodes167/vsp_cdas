import { motion } from "framer-motion";

interface KPICardProps {
  icon: string;
  label: string;
  value: number | string;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  color?: "orange" | "blue" | "green" | "purple" | "red" | "cyan";
  delay?: number;
}

const colorMap = {
  orange: "border-orange-300 bg-orange-50",
  blue: "border-blue-300 bg-blue-50",
  green: "border-green-300 bg-green-50",
  purple: "border-purple-300 bg-purple-50",
  red: "border-red-300 bg-red-50",
  cyan: "border-cyan-300 bg-cyan-50",
};

const colorTextMap = {
  orange: "text-orange-700",
  blue: "text-blue-700",
  green: "text-green-700",
  purple: "text-purple-700",
  red: "text-red-700",
  cyan: "text-cyan-700",
};

export default function KPICard({
  icon,
  label,
  value,
  subtitle,
  trend,
  color = "blue",
  delay = 0,
}: KPICardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4, scale: 1.02 }}
      className={`rounded-2xl border-2 border-dashed ${colorMap[color]} p-6 shadow-sm transition duration-300 ease-out hover:shadow-xl hover:border-orange-300`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-steel-600">{label}</p>
          <p className="mt-2 text-4xl font-bold text-steel-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-steel-500">{subtitle}</p>}
        </div>
        <motion.span
          className="text-4xl"
          whileHover={{ rotate: 8 }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
        >
          {icon}
        </motion.span>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-1">
          <span className={trend === "up" ? "text-green-600" : trend === "down" ? "text-red-600" : "text-steel-500"}>
            {trend === "up" ? "↗" : trend === "down" ? "↘" : "→"}
          </span>
          <span className="text-xs font-medium text-steel-600">
            {trend === "up" ? "Increasing" : trend === "down" ? "Decreasing" : "Stable"}
          </span>
        </div>
      )}
    </motion.div>
  );
}
