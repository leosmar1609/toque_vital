import {
  ClipboardPlus, Hand, Waves, Activity, HeartPulse, Flower2, Ear, Target, TrendingUp, House,
  ShieldCheck, Sparkles, RefreshCw, Video, Droplets, Gem, Footprints, Moon, Award,
} from 'lucide-react'

const REGISTRY = {
  ClipboardPlus, Hand, Waves, Activity, HeartPulse, Flower2, Ear, Target, TrendingUp, House,
  ShieldCheck, Sparkles, RefreshCw, Video, Droplets, Gem, Footprints, Moon, Award,
}

// Ícone por nome (os dados fictícios guardam só o nome)
export default function Icon({ name, ...props }) {
  const Cmp = REGISTRY[name] ?? Sparkles
  return <Cmp {...props} />
}
