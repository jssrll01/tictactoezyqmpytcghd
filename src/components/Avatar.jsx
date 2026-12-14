import { Bot, Cat, Crown, Dog, Flame, Ghost, Heart, Rocket, Star, User, Zap } from 'lucide-react'

const ICONS = { user: User, cat: Cat, dog: Dog, rocket: Rocket, crown: Crown, ghost: Ghost, star: Star, zap: Zap, flame: Flame, heart: Heart }
export const AVATARS = Object.keys(ICONS)

export default function Avatar({ id }) {
  const Icon = id === 'bot' ? Bot : ICONS[id] || User
  return <span className="avatar"><Icon size={20} /></span>
}
