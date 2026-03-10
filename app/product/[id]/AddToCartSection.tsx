"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

interface Product { id: number; name: string; stock: number }

export default function AddToCartSection({ product }: { product: Product }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const inStock = product.stock > 0;

  async function handleAddToCart() {
    if (!session?.user) { router.push("/login"); return; }
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/cart", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({productId:product.id,quantity}),
      });
      const data = await res.json();
      if (res.ok) setMessage({ text:"¡Agregado al carrito!", ok:true });
      else setMessage({ text:data.error||"Error al agregar al carrito", ok:false });
    } catch { setMessage({ text:"Error de red", ok:false }); }
    finally { setLoading(false); }
  }

  return (
    <Box sx={{ display:"flex",flexDirection:"column",gap:2 }}>
      {inStock && (
        <Box sx={{ display:"flex",alignItems:"center",gap:1 }}>
          <Typography variant="body2" sx={{ color:"text.secondary",mr:1 }}>Cant.:</Typography>
          <IconButton
            size="small"
            onClick={()=>setQuantity(Math.max(1,quantity-1))}
            disabled={quantity<=1}
            sx={{ border:"1px solid",borderColor:"divider",borderRadius:"8px",width:36,height:36 }}
          >
            <RemoveIcon fontSize="small"/>
          </IconButton>
          <TextField
            data-testid="product-quantity-input"
            type="number"
            value={quantity}
            onChange={(e)=>{const v=parseInt(e.target.value);if(!isNaN(v)&&v>=1&&v<=99)setQuantity(v);}}
            disabled={!inStock}
            inputProps={{min:1,max:Math.min(99,product.stock),style:{textAlign:"center",padding:"6px 0"}}}
            sx={{ width:56,"& .MuiOutlinedInput-root":{borderRadius:"8px"} }}
            size="small"
          />
          <IconButton
            size="small"
            onClick={()=>setQuantity(Math.min(99,quantity+1))}
            disabled={quantity>=99||quantity>=product.stock}
            sx={{ border:"1px solid",borderColor:"divider",borderRadius:"8px",width:36,height:36 }}
          >
            <AddIcon fontSize="small"/>
          </IconButton>
        </Box>
      )}

      {message && (
        <Alert severity={message.ok?"success":"error"} sx={{ borderRadius:"10px",py:0.5 }}>
          {message.text}
        </Alert>
      )}

      <Button
        data-testid="product-add-to-cart"
        variant="contained"
        size="large"
        disabled={!inStock||loading}
        onClick={handleAddToCart}
        startIcon={<ShoppingCartIcon/>}
        sx={{ borderRadius:"12px",py:1.5,px:4,fontWeight:700,alignSelf:"flex-start" }}
      >
        {loading ? "Agregando…" : inStock ? "Agregar al carrito" : "Sin stock"}
      </Button>
    </Box>
  );
}
