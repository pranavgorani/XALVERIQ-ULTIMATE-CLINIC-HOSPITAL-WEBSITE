import {
  Activity,
  Ambulance,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Microscope,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const MAP = {
  HeartPulse,
  Brain,
  Bone,
  Stethoscope,
  Baby,
  ShieldCheck,
  Sparkles,
  Smile,
  Eye,
  Ear,
  Activity,
  Microscope,
  Ambulance,
};

export function DepartmentIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  const Comp = MAP[name as keyof typeof MAP] || Stethoscope;
  return <Comp className={className} />;
}
