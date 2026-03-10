import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import AddToCartSection from "./AddToCartSection";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Link from "next/link";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = parseInt(id);
  if (isNaN(productId)) notFound();
  const product = await db.select().from(products).where(eq(products.id, productId)).get();
  if (!product) notFound();

  const inStock = product.stock > 0;
  const COLORS = ["#e0f2fe","#f0fdf4","#fef3c7","#fce7f3","#ede9fe","#fff1f2"];
  const bgColor = COLORS[product.id % COLORS.length];

  return (
    <Box>
      {/* Breadcrumb */}
      <Link href="/" style={{ display:"inline-flex",alignItems:"center",gap:4,color:"inherit",textDecoration:"none",marginBottom:24 }}>
        <ArrowBackIosNewIcon sx={{ fontSize:13, color:"text.secondary" }}/>
        <Typography variant="body2" sx={{ fontWeight:500, color:"text.secondary","&:hover":{color:"text.primary"} }}>Volver a productos</Typography>
      </Link>

      <Paper elevation={0} sx={{ borderRadius:"20px",border:"1px solid",borderColor:"divider",overflow:"hidden",maxWidth:900,mx:"auto" }}>
        <Box sx={{ display:"flex",flexDirection:{xs:"column",md:"row"} }}>
          {/* Image */}
          <Box sx={{ bgcolor:bgColor,width:{xs:"100%",md:380},minHeight:320,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <Typography sx={{ fontSize:100,lineHeight:1 }}>📦</Typography>
          </Box>

          {/* Details */}
          <Box sx={{ p:{xs:3,sm:4},flex:1 }}>
            <Box sx={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",mb:2,gap:2 }}>
              <Typography variant="h5" sx={{ fontWeight:800,letterSpacing:"-0.3px",lineHeight:1.3 }}>
                {product.name}
              </Typography>
              <Chip
                label={inStock ? "En stock" : "Sin stock"}
                color={inStock ? "success" : "error"}
                size="small"
                sx={{ flexShrink:0,mt:0.5 }}
              />
            </Box>

            {product.description && (
              <Typography variant="body2" sx={{ color:"text.secondary",mb:3,lineHeight:1.7 }}>
                {product.description}
              </Typography>
            )}

            <Divider sx={{ mb:3 }}/>

            <Box sx={{ display:"flex",alignItems:"center",gap:4,mb:3 }}>
              <Box>
                <Typography variant="caption" sx={{ color:"text.secondary",display:"block",mb:0.5 }}>Precio</Typography>
                <Typography variant="h4" sx={{ fontWeight:800,color:"secondary.main",letterSpacing:"-0.5px" }}>
                  Bs {product.price.toFixed(2)}
                </Typography>
              </Box>
              {inStock && (
                <Box>
                  <Typography variant="caption" sx={{ color:"text.secondary",display:"block",mb:0.5 }}>Disponible</Typography>
                  <Typography variant="body1" sx={{ fontWeight:700,color:"success.main" }}>
                    {product.stock} unidades
                  </Typography>
                </Box>
              )}
            </Box>

            <AddToCartSection product={product} />
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
