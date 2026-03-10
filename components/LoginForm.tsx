"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import InputAdornment from "@mui/material/InputAdornment";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) { setError("Correo o contraseña incorrectos"); }
      else { router.push("/"); router.refresh(); }
    } catch { setError("Ocurrió un error inesperado"); }
    finally { setLoading(false); }
  }

  return (
    <Box sx={{ minHeight:"calc(100vh - 64px)",display:"flex",alignItems:"center",justifyContent:"center",bgcolor:"background.default",py:6,px:2 }}>
      <Paper elevation={0} sx={{ width:"100%",maxWidth:440,borderRadius:"20px",border:"1px solid",borderColor:"divider",p:{xs:3,sm:5} }}>
        <Box sx={{ mb:4 }}>
          <Typography variant="h5" sx={{ fontWeight:800,mb:0.5,color:"text.primary" }}>Bienvenido de nuevo</Typography>
          <Typography variant="body2" sx={{ color:"text.secondary" }}>Inicia sesión en tu cuenta de BytesStore</Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display:"flex",flexDirection:"column",gap:2.5 }}>
          <TextField
            id="login-email"
            inputProps={{"data-testid":"login-email"}}
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            required
            fullWidth
            InputProps={{ startAdornment:<InputAdornment position="start"><EmailOutlinedIcon fontSize="small" sx={{color:"text.secondary"}}/></InputAdornment> }}
          />
          <TextField
            id="login-password"
            inputProps={{"data-testid":"login-password"}}
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
            fullWidth
            InputProps={{ startAdornment:<InputAdornment position="start"><LockOutlinedIcon fontSize="small" sx={{color:"text.secondary"}}/></InputAdornment> }}
          />

          {error && (
            <Alert data-testid="login-error" severity="error" sx={{ borderRadius:"10px" }}>
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            data-testid="login-submit"
            fullWidth
            variant="contained"
            disabled={loading}
            size="large"
            sx={{ borderRadius:"10px",py:1.5,mt:0.5 }}
          >
            {loading ? "Iniciando sesión…" : "Iniciar sesión"}
          </Button>
        </Box>

        <Divider sx={{ my:3 }}/>
        <Typography variant="body2" align="center" sx={{ color:"text.secondary" }}>
          ¿No tienes una cuenta?{" "}
          <Typography component={Link} href="/register" variant="body2" sx={{ color:"secondary.main",fontWeight:700,textDecoration:"none","&:hover":{textDecoration:"underline"} }}>
            Crear una
          </Typography>
        </Typography>
      </Paper>
    </Box>
  );
}
