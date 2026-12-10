'use client'

import React from 'react'

/**
 * @author: @emerald-ui
 * @description: Animated Dropdown Component with smooth transitions and click-outside behavior
 * @version: 1.0.0
 * @date: 2026-02-03
 * @license: MIT
 * @website: https://emerald-ui.com
 */
import { useState, useRef, FC, ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'default' | 'outline' | 'ghost' | 'link' | 'nav'
    size?: 'default' | 'sm' | 'lg' | 'icon' | 'none'
  }
>(({ className, variant = 'default', size = 'default', ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      variant === 'nav'
        ? 'bg-transparent rounded-sm focus-visible:ring-offset-0'
        : variant === 'outline'
          ? 'border border-input bg-background hover:bg-accent hover:text-accent-foreground'
          : variant === 'ghost'
            ? 'hover:bg-accent hover:text-accent-foreground'
            : variant === 'link'
              ? 'text-primary underline-offset-4 hover:underline'
              : 'bg-primary text-primary-foreground hover:bg-primary/90',
      size === 'none'
        ? ''
        : size === 'sm'
          ? 'h-9 px-3'
          : size === 'lg'
            ? 'h-11 px-8'
            : size === 'icon'
              ? 'h-10 w-10'
              : 'h-10 px-4 py-2',
      className
    )}
    {...props}
  />
))
Button.displayName = 'Button'

function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  handler: () => void
) {
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) handler()
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [ref, handler])
}

export interface DropdownItem {
  name: string
  link?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
}

export interface AnimatedDropdownProps {
  items?: DropdownItem[]
  text?: string
  className?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  align?: 'center' | 'left' | 'right'
  triggerVariant?: 'default' | 'outline' | 'ghost' | 'link' | 'nav'
  triggerSize?: 'default' | 'sm' | 'lg' | 'icon' | 'none'
  triggerClassName?: string
  menuClassName?: string
  itemClassName?: string
  chevronClassName?: string
  menuAriaLabel?: string
}

const DEMO: DropdownItem[] = [
  { name: 'Documentation', link: '#' },
  { name: 'Components', link: '#' },
  { name: 'Examples', link: '#' },
  { name: 'GitHub', link: '#' },
]

export default function AnimatedDropdown({
  items = DEMO,
  text = 'Select Option',
  className,
  open,
  onOpenChange,
  align = 'center',
  triggerVariant = 'outline',
  triggerSize = 'default',
  triggerClassName,
  menuClassName,
  itemClassName,
  chevronClassName,
  menuAriaLabel,
}: AnimatedDropdownProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = typeof open === 'boolean'
  const isOpen = isControlled ? open : internalOpen

  const setOpenState = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  React.useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenState(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, setOpenState])

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2'

  return (
    <OnClickOutside onClickOutside={() => isOpen && setOpenState(false)}>
      <div
        data-state={isOpen ? 'open' : 'closed'}
        className={cn('group relative inline-block', className)}
      >
        <Button
          type='button'
          variant={triggerVariant}
          size={triggerSize}
          aria-haspopup='menu'
          aria-expanded={isOpen}
          onClick={() => setOpenState(!isOpen)}
          className={cn('gap-1.5', triggerClassName)}
        >
          <span>{text}</span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className='inline-flex items-center'
          >
            <ChevronDown className={cn('h-5 w-5', chevronClassName)} aria-hidden='true' />
          </motion.div>
        </Button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              role='menu'
              aria-label={menuAriaLabel ?? `${text} menu`}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{
                duration: 0.2,
                ease: 'easeOut',
              }}
              className={cn(
                'absolute top-[calc(100%+0.5rem)] z-50 w-fit min-w-full',
                alignClass,
                'overflow-hidden rounded-md',
                'bg-white text-black',
                'border border-neutral-200',
                'shadow-lg',
                menuClassName
              )}
            >
              <motion.div
                initial='hidden'
                animate='visible'
                variants={{
                  visible: {
                    transition: {
                      staggerChildren: 0.03,
                    },
                  },
                }}
              >
                {items.map((item, index) => {
                  const itemClasses = cn(
                    'inline-block w-full px-3 py-2 text-sm text-left',
                    'border-b border-neutral-200 last:border-b-0',
                    'bg-white hover:bg-neutral-100',
                    'transition-colors duration-150',
                    'text-black no-underline cursor-pointer',
                    itemClassName
                  )
                  const itemVariants = {
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0 },
                  }

                  if (item.link) {
                    return (
                      <motion.a
                        key={`${item.name}-${index}`}
                        href={item.link}
                        role='menuitem'
                        variants={itemVariants}
                        onClick={(e) => {
                          item.onClick?.(e)
                          setOpenState(false)
                        }}
                        className={itemClasses}
                      >
                        {item.name}
                      </motion.a>
                    )
                  }

                  return (
                    <motion.button
                      key={`${item.name}-${index}`}
                      type='button'
                      role='menuitem'
                      variants={itemVariants}
                      onClick={(e) => {
                        item.onClick?.(e)
                        setOpenState(false)
                      }}
                      className={itemClasses}
                    >
                      {item.name}
                    </motion.button>
                  )
                })}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </OnClickOutside>
  )
}

interface Props {
  children: ReactNode
  onClickOutside: () => void
  classes?: string
}

const OnClickOutside: FC<Props> = ({ children, onClickOutside, classes }) => {
  const wrapperRef = useRef<HTMLDivElement>(null)

  useClickOutside(wrapperRef, onClickOutside)

  return (
    <div ref={wrapperRef} className={cn(classes)}>
      {children}
    </div>
  )
}
