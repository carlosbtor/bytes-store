"use client";

import { useState } from "react";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

interface CartItemData {
  id: number;
  quantity: number;
  product: { id: number; name: string; price: number; stock: number };
}

const COLORS = ["#e0f2fe","#f0fdf4","#fef3c7","#fce7f3","#ede9fe","#fff1f2"];

export default function CartItem({ item, onUpdate }: { item: CartItemData; onUpdate: () => void }) {
  const [quantity, setQuantity] = useState(item.quantity);
  const [loading, setLoading] = useState(false);
  const bgColor = COLORS[item.product.id % COLORS.length];

  async function handleQuantityChange(newQty: number) {
    if (newQty < 1 || newQty > 99) return;
    setLoading(true);
    try {
      const res = await fetch("/api/cart", { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify({cartItemId:item.id,quantity:newQty}) });
      if (res.ok) { setQuantity(newQty); onUpdate(); }
    } finally { setLoading(false); }
  }

  async function handleRemove() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart", { method:"DELETE", headers:{"Content-Type":"application/json"}, body:JSON.stringify({cartItemId:item.id}) });
      if (res.ok) onUpdate();
    } finally { setLoading(false); }
  }

  return (
    <Paper data-testid="cart-item" variant="outlined" sx={{ display:"flex",alignItems:"center",gap:2,p:2,borderRadius:"14px",borderColor:"divider" }}>
      <Box sx={{ width:72,height:72,bgcolor:bgColor,borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:28 }}>📦</Box>
      <Box sx={{ flexGrow:1,minWidth:0 }}>
        <Typography variant="body1" sx={{ fontWeight:600,color:"text.primary",mb:0.5 }}>{item.product.name}</Typography>
        <Typography variant="body2" sx={{ color:"text.secondary" }}>Bs {item.product.price.toFixed(2)} c/u</Typography>
      </Box>
      <Box sx={{ display:"flex",alignItems:"center",gap:0.5 }}>
        <IconButton size="small" onClick={()=>handleQuantityChange(quantity-1)} disabled={loading||quantity<=1} sx={{ border:"1px solid",borderColor:"divider",borderRadius:"8px",width:32,height:32 }}>
          <RemoveIcon fontSize="small"/>
        </IconButton>
        <TextField data-testid="cart-item-quantity" type="number" value={quantity} onChange={(e)=>{const v=parseInt(e.target.value);if(!isNaN(v))handleQuantityChange(v);}} disabled={loading} inputProps={{min:1,max:99,style:{textAlign:"center",padding:"4px 0"}}} sx={{ width:52,"& .MuiOutlinedInput-root":{borderRadius:"8px"} }} size="small"/>
        <IconButton size="small" onClick={()=>handleQuantityChange(quantity+1)} disabled={loading||quantity>=99} sx={{ border:"1px solid",borderColor:"divider",borderRadius:"8px",width:32,height:32 }}>
          <AddIcon fontSize="small"/>
        </IconButton>
      </Box>
      <Typography variant="body1" sx={{ fontWeight:700,color:"secondary.main",minWidth:72,textAlign:"right" }}>Bs {(item.product.price*quantity).toFixed(2)}</Typography>
      <Button data-testid="cart-item-remove" onClick={handleRemove} disabled={loading} color="error" size="small" startIcon={<DeleteOutlineIcon/>} sx={{ minWidth:"auto",borderRadius:"8px",px:1 }}>Eliminar</Button>
    </Paper>
  );
}
