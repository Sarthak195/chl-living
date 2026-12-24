// Central icon resolver so the rest of the app refers to icons by name.
// Explicit imports keep the bundle tree-shakeable (no barrel import).
import {
  LayoutDashboard, Activity, Users, ClipboardList, Watch, BellRing, BarChart3,
  Settings, HeartPulse, Waves, Droplet, Wind, Thermometer,
  Search, Bell, ChevronRight, ChevronDown, LogOut, Wifi, WifiOff, Menu, X,
  Upload, FileText, CheckCircle2, AlertTriangle, CircleAlert, Circle, Plus,
  ArrowLeft, User, ShieldAlert, Clock, BatteryMedium, BatteryWarning,
  Stethoscope, Pill, FlaskConical, RefreshCw, Download, Siren, Radio,
  BedDouble, ScrollText,
} from 'lucide-react'

const MAP = {
  LayoutDashboard, Activity, Users, ClipboardList, Watch, BellRing, BarChart3,
  Settings, HeartPulse, Waves, Droplet, Wind, Thermometer,
  Search, Bell, ChevronRight, ChevronDown, LogOut, Wifi, WifiOff, Menu, X,
  Upload, FileText, CheckCircle2, AlertTriangle, CircleAlert, Circle, Plus,
  ArrowLeft, User, ShieldAlert, Clock, BatteryMedium, BatteryWarning,
  Stethoscope, Pill, FlaskConical, RefreshCw, Download, Siren, Radio,
  BedDouble, ScrollText,
}

export default function Icon({ name, className, size = 18, strokeWidth = 2 }) {
  const Cmp = MAP[name] || Circle
  return <Cmp className={className} size={size} strokeWidth={strokeWidth} aria-hidden="true" />
}
