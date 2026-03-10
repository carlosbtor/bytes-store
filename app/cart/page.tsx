"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CartItem from "@/components/CartItem";
import { calculateCartTotal, calculateDiscount } from "@/lib/cart";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

interface CartItemData {
  id: number;
  quantity: number;
  product: { id: number; name: string; price: number; stock: number };
}

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;
  const [items, setItems] = useState<CartItemData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      if (res.ok) { const data = await res.json(); setItems(data); }
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") { routerRef.current.push("/login"); return; }
    if (status === "authenticated") fetchCart();
  }, [status, fetchCart]);

  if (status === "loading" || loading) {
    return (
      <Box sx={{ display:"flex",justifyContent:"center",alignItems:"center",minHeight:"40vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!session) return null;

  const { subtotal, discount, total } = calculateCartTotal(
    items.map((i) => ({ price: i.product.price, quantity: i.quantity }))
  );
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const discountRate = calculateDiscount(totalItems);

  function getNextTierMessage(): string | null {
    if (totalItems >= 20) return null;
    if (totalItems >= 10) return `Agrega ${20 - totalItems} artículo(s) más para desbloquear 15% de descuento`;
    if (totalItems >= 5) return `Agrega ${10 - totalItems} artículo(s) más para desbloquear 10% de descuento`;
    return `Agrega ${5 - totalItems} artículo(s) más para desbloquear 5% de descuento`;
  }

  const nextTierMsg = getNextTierMessage();

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight:800,mb:0.5,letterSpacing:"-0.5px" }}>Tu carrito</Typography>
      <Typography variant="body2" sx={{ color:"text.secondary",mb:4 }}>
        {items.length === 0 ? "Sin artículos aún" : `${totalItems} artículo(s) en tu carrito`}
      </Typography>

      {items.length === 0 ? (
        <Box sx={{ textAlign:"center",py:10 }}>
          <ShoppingBagOutlinedIcon sx={{ fontSize:80,color:"text.disabled",mb:2 }}/>
          <Typography variant="h6" sx={{ color:"text.secondary",mb:1 }}>Tu carrito está vacío</Typography>
          <Typography variant="body2" sx={{ color:"text.secondary",mb:3 }}>Empieza a comprar para agregar artículos</Typography>
          <Button component={Link} href="/" variant="contained" sx={{ borderRadius:"10px",px:4 }}>Ver productos</Button>
        </Box>
      ) : (
        <Box sx={{ display:"flex",gap:4,flexDirection:{xs:"column",lg:"row"},alignItems:"flex-start" }}>
          {/* Cart Items */}
          <Box sx={{ flex:1,display:"flex",flexDirection:"column",gap:2 }}>
            {items.map((item) => (
              <CartItem key={item.id} item={item} onUpdate={fetchCart} />
            ))}
          </Box>

          {/* Order Summary */}
          <Paper
            elevation={0}
            sx={{ width:{xs:"100%",lg:340},flexShrink:0,borderRadius:"20px",border:"1px solid",borderColor:"divider",p:3,position:{lg:"sticky"},top:88 }}
          >
            <Typography variant="h6" sx={{ fontWeight:700,mb:3 }}>Resumen del pedido</Typography>

            <Box sx={{ display:"flex",flexDirection:"column",gap:2 }}>
              <Box sx={{ display:"flex",justifyContent:"space-between" }}>
                <Typography variant="body2" sx={{ color:"text.secondary" }}>Subtotal ({totalItems} artículos)</Typography>
                <Typography data-testid="cart-subtotal" variant="body2" sx={{ fontWeight:600 }}>Bs {subtotal.toFixed(2)}</Typography>
              </Box>

              <Box sx={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <Box sx={{ display:"flex",alignItems:"center",gap:1 }}>
                  <Typography variant="body2" sx={{ color:"text.secondary" }}>Descuento</Typography>
                  <Chip
                    data-testid="cart-discount-rate"
                    label={`${(discountRate * 100).toFixed(0)}% off`}
                    size="small"
                    color={discountRate > 0 ? "success" : "default"}
                    sx={{ height:20,fontSize:11 }}
                  />
                </Box>
                <Typography data-testid="cart-discount" variant="body2" sx={{ fontWeight:600,color:"success.main" }}>
                  -Bs {discount.toFixed(2)}
                </Typography>
              </Box>

              <Divider />

              <Box sx={{ display:"flex",justifyContent:"space-between" }}>
                <Typography variant="body1" sx={{ fontWeight:800 }}>Total</Typography>
                <Typography data-testid="cart-total" variant="body1" sx={{ fontWeight:800,color:"secondary.main" }}>
                  Bs {total.toFixed(2)}
                </Typography>
              </Box>
            </Box>

            {nextTierMsg && (
              <Alert
                data-testid="cart-next-tier"
                icon={<TrendingUpIcon fontSize="small"/>}
                severity="info"
                sx={{ mt:2.5,borderRadius:"12px",fontSize:12 }}
              >
                {nextTierMsg}
              </Alert>
            )}
            {!nextTierMsg && totalItems >= 20 && (
              <Alert
                data-testid="cart-next-tier"
                severity="success"
                sx={{ mt:2.5,borderRadius:"12px",fontSize:12 }}
              >
                ¡Descuento máximo del 15% aplicado!
              </Alert>
            )}

            <Button fullWidth variant="contained" size="large" sx={{ mt:3,borderRadius:"12px",py:1.5,fontWeight:700 }}>
              Proceder al pago
            </Button>
            <Button fullWidth component={Link} href="/" variant="text" sx={{ mt:1,borderRadius:"12px",color:"text.secondary" }}>
              Continuar comprando
            </Button>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
