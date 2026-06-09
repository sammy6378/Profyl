import { StrictMode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import { Toaster } from "sonner";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right" // or "top-center", "bottom-right", etc.
          richColors // enables colored toasts
          closeButton // adds a close button
          duration={4000} // how long toasts stay visible (ms)
          expand={false} // whether to expand on hover
          visibleToasts={3} // max number of visible toasts
          theme="system" // "light", "dark", or "system"
          className="your-class" // custom CSS class
        />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
