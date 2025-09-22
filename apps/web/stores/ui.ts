import { create } from 'zustand'

interface ToastMessage {
  id: string
  title?: string
  description: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

interface DialogState {
  isOpen: boolean
  title?: string
  description?: string
  content?: React.ReactNode
  onConfirm?: () => void
  onCancel?: () => void
}

interface UIState {
  sidebarOpen: boolean
  toasts: ToastMessage[]
  dialog: DialogState
  loading: boolean
  loadingMessage?: string
}

interface UIActions {
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  addToast: (toast: Omit<ToastMessage, 'id'>) => void
  removeToast: (id: string) => void
  clearToasts: () => void
  openDialog: (dialog: Omit<DialogState, 'isOpen'>) => void
  closeDialog: () => void
  setLoading: (loading: boolean, message?: string) => void
}

export const useUIStore = create<UIState & UIActions>((set, get) => ({
  sidebarOpen: false,
  toasts: [],
  dialog: { isOpen: false },
  loading: false,
  loadingMessage: undefined,

  setSidebarOpen: (open: boolean) => {
    set({ sidebarOpen: open })
  },

  toggleSidebar: () => {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }))
  },

  addToast: (toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newToast: ToastMessage = {
      ...toast,
      id,
      duration: toast.duration || 5000,
    }
    
    set((state) => ({
      toasts: [...state.toasts, newToast],
    }))

    // Auto-remove toast after duration
    setTimeout(() => {
      get().removeToast(id)
    }, newToast.duration)
  },

  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
  },

  clearToasts: () => {
    set({ toasts: [] })
  },

  openDialog: (dialog: Omit<DialogState, 'isOpen'>) => {
    set({
      dialog: {
        ...dialog,
        isOpen: true,
      },
    })
  },

  closeDialog: () => {
    set({
      dialog: { isOpen: false },
    })
  },

  setLoading: (loading: boolean, message?: string) => {
    set({
      loading,
      loadingMessage: message,
    })
  },
}))

// Convenience hooks
export const useToast = () => {
  const { addToast, removeToast, clearToasts } = useUIStore()
  
  return {
    toast: addToast,
    removeToast,
    clearToasts,
    success: (message: string, title?: string) => 
      addToast({ type: 'success', description: message, title }),
    error: (message: string, title?: string) => 
      addToast({ type: 'error', description: message, title }),
    warning: (message: string, title?: string) => 
      addToast({ type: 'warning', description: message, title }),
    info: (message: string, title?: string) => 
      addToast({ type: 'info', description: message, title }),
  }
}