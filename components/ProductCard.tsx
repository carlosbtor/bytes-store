"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
}

interface ProductCardProps {
  product: Product;
  onCartUpdate?: () => void;
}

const PLACEHOLDER_COLORS = ["#e0f2fe","#f0fdf4","#fef3c7","#fce7f3","#ede9fe","#fff1f2"];

export default function ProductCard({ product, onCartUpdate }: ProductCardProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState<{ msg: string; ok: boolean } | null>(null);
  const inStock = product.stock > 0;
  const bgColor = PLACEHOLDER_COLORS[product.id % PLACEHOLDER_COLORS.length];

  async function handleAddToCart() {
    if (!session?.user) { router.push("/login"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      const data = await res.json();
      if (res.ok) { setSnack({ msg: "¡Agregado al carrito!", ok: true }); onCartUpdate?.(); }
      else { setSnack({ msg: data.error || "Error al agregar al carrito", ok: false }); }
    } catch { setSnack({ msg: "Error de red", ok: false }); }
    finally { setLoading(false); }
  }

  return (
    <>
      <Card data-testid="product-card" sx={{ display:"flex",flexDirection:"column",height:"100%",borderRadius:"16px",border:"1px solid",borderColor:"divider",transition:"all 0.2s ease","&:hover":{transform:"translateY(-2px)"} }}>
        <Box component={Link} href={`/product/${product.id}`} sx={{ bgcolor:bgColor,height:180,display:"flex",alignItems:"center",justifyContent:"center",textDecoration:"none",borderRadius:"16px 16px 0 0",overflow:"hidden",position:"relative" }}>
          <Typography sx={{ fontSize:56,lineHeight:1 }}>📦</Typography>
          {!inStock && (
            <Box sx={{ position:"absolute",inset:0,bgcolor:"rgba(255,255,255,0.75)",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <Chip label="Sin stock" color="error" size="small" />
            </Box>
          )}
        </Box>
        <CardContent sx={{ flexGrow:1,pb:1,px:2,pt:2 }}>
          <Typography data-testid="product-card-name" component={Link} href={`/product/${product.id}`} variant="body1" sx={{ fontWeight:600,color:"text.primary",textDecoration:"none",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",lineHeight:1.4,mb:1,"&:hover":{color:"secondary.main"} }}>
            {product.name}
          </Typography>
          <Box sx={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <Typography data-testid="product-card-price" variant="h6" sx={{ fontWeight:700,color:"secondary.main" }}>
              Bs {product.price.toFixed(2)}
            </Typography>
            <Typography data-testid="product-card-stock" variant="caption" sx={{ color:inStock?"success.main":"error.main",fontWeight:600 }}>
              {inStock ? `${product.stock} disponibles` : "Sin stock"}
            </Typography>
          </Box>
        </CardContent>
        <CardActions sx={{ px:2,pb:2,pt:0 }}>
          <Button data-testid="product-add-to-cart" fullWidth variant={inStock?"contained":"outlined"} disabled={!inStock||loading} onClick={handleAddToCart} startIcon={<ShoppingCartIcon fontSize="small"/>} sx={{ borderRadius:"10px",py:1 }}>
            {loading ? "Agregando…" : inStock ? "Agregar al carrito" : "No disponible"}
          </Button>
        </CardActions>
      </Card>
      <Snackbar open={!!snack} autoHideDuration={2500} onClose={()=>setSnack(null)} anchorOrigin={{vertical:"bottom",horizontal:"center"}}>
        <Alert onClose={()=>setSnack(null)} severity={snack?.ok?"success":"error"} sx={{width:"100%"}}>{snack?.msg}</Alert>
      </Snackbar>
    </>
  );
}
