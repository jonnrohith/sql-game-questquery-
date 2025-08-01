import React, { createContext, useContext, useState } from 'react';
import { cn } from '../../lib/utils.js';

const SidebarContext = createContext();

export function SidebarProvider({ children }) {
  const [isOpen, setIsOpen] = useState(true);
  
  return (
    <SidebarContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function Sidebar({ className, children, ...props }) {
  const { isOpen } = useContext(SidebarContext);
  
  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen w-64 transform transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:relative md:translate-x-0",
        className
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

export function SidebarHeader({ className, children, ...props }) {
  return (
    <div className={cn("flex h-16 items-center px-4", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarContent({ className, children, ...props }) {
  return (
    <div className={cn("flex-1 overflow-auto", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarFooter({ className, children, ...props }) {
  return (
    <div className={cn("border-t p-4", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroup({ children }) {
  return <div className="space-y-4">{children}</div>;
}

export function SidebarGroupLabel({ className, children, ...props }) {
  return (
    <div className={cn("px-3 text-xs font-semibold text-muted-foreground", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroupContent({ children }) {
  return <div className="space-y-1">{children}</div>;
}

export function SidebarMenu({ className, children, ...props }) {
  return (
    <nav className={cn("space-y-1", className)} {...props}>
      {children}
    </nav>
  );
}

export function SidebarMenuItem({ children }) {
  return <div>{children}</div>;
}

export function SidebarMenuButton({ className, asChild = false, children, ...props }) {
  const Comp = asChild ? 'div' : 'button';
  return (
    <Comp
      className={cn(
        "flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}

export function SidebarTrigger({ className, ...props }) {
  const { setIsOpen } = useContext(SidebarContext);
  
  return (
    <button
      className={cn("md:hidden", className)}
      onClick={() => setIsOpen(prev => !prev)}
      {...props}
    >
      <svg
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 6h16M4 12h16M4 18h16"
        />
      </svg>
    </button>
  );
} 