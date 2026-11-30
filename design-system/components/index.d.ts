import type * as React from 'react';
type Vertical = 'creative' | 'tech' | 'marketing';
type IconName = 'arrowRight' | 'arrowUpRight' | 'sparkles' | 'code' | 'trendingUp' | 'check' | 'menu' | 'mail' | 'layers';
interface LinkItem { label: string; href?: string; active?: boolean }
export interface LogoProps { variant?: 'full' | 'short' | 'mark'; tone?: 'dark' | 'light' | 'mono'; vertical?: Vertical; height?: number; label?: string; className?: string }
export declare function Logo(props: LogoProps): React.ReactElement;
export interface IconProps { name: IconName; size?: number; label?: string; className?: string }
export declare function Icon(props: IconProps): React.ReactElement;
export interface ButtonProps { variant?: 'primary' | 'secondary' | 'ghost'; size?: 'sm' | 'md' | 'lg'; icon?: IconName; href?: string; onBrand?: boolean; type?: 'button' | 'submit'; disabled?: boolean; onClick?: React.MouseEventHandler; className?: string; children?: React.ReactNode }
export declare function Button(props: ButtonProps): React.ReactElement;
export interface EyebrowProps { tone?: 'accent' | Vertical; onBrand?: boolean; className?: string; children?: React.ReactNode }
export declare function Eyebrow(props: EyebrowProps): React.ReactElement;
export interface TagProps { tone?: 'neutral' | Vertical; className?: string; children?: React.ReactNode }
export declare function Tag(props: TagProps): React.ReactElement;
export interface NavBarProps { links?: LinkItem[]; cta?: { label: string; href?: string }; tone?: 'dark' | 'light'; homeHref?: string }
export declare function NavBar(props: NavBarProps): React.ReactElement;
export interface SectionHeaderProps { eyebrow?: React.ReactNode; tone?: 'accent' | Vertical; title: React.ReactNode; lede?: React.ReactNode; align?: 'start' | 'center' }
export declare function SectionHeader(props: SectionHeaderProps): React.ReactElement;
export interface HeroProps { eyebrow?: React.ReactNode; title: React.ReactNode; lede?: React.ReactNode; primary?: { label: string; href?: string }; secondary?: { label: string; href?: string }; showMark?: boolean }
export declare function Hero(props: HeroProps): React.ReactElement;
export interface CapabilityCardProps { vertical: Vertical; title: React.ReactNode; description?: React.ReactNode; points?: string[]; href?: string; linkLabel?: string; label?: string }
export declare function CapabilityCard(props: CapabilityCardProps): React.ReactElement;
export interface ProcessStepsProps { steps: { title: string; body: string }[] }
export declare function ProcessSteps(props: ProcessStepsProps): React.ReactElement;
export interface CTABandProps { eyebrow?: React.ReactNode; title: React.ReactNode; body?: React.ReactNode; action?: { label: string; href?: string } }
export declare function CTABand(props: CTABandProps): React.ReactElement;
export interface TextFieldProps { label: string; id?: string; type?: string; placeholder?: string; defaultValue?: string; hint?: string; error?: string; optional?: boolean; multiline?: boolean }
export declare function TextField(props: TextFieldProps): React.ReactElement;
export interface FooterProps { tagline?: string; columns?: { title: string; links: LinkItem[] }[]; legal?: string; locations?: string }
export declare function Footer(props: FooterProps): React.ReactElement;
declare global { interface Window { GeckoUI: { Logo: typeof Logo; Icon: typeof Icon; Button: typeof Button; Eyebrow: typeof Eyebrow; Tag: typeof Tag; NavBar: typeof NavBar; SectionHeader: typeof SectionHeader; Hero: typeof Hero; CapabilityCard: typeof CapabilityCard; ProcessSteps: typeof ProcessSteps; CTABand: typeof CTABand; TextField: typeof TextField; Footer: typeof Footer } } }
