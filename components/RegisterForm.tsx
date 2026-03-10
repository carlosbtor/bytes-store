"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerSchema } from "@/lib/validators";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import InputAdornment from "@mui/material/InputAdornment";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{name?:string;email?:string;password?:string}>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    const parsed = registerSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      const errs: {name?:string;email?:string;password?:string} = {};
      for (const issue of parsed.error.issues) {
        const f = issue.path[0] as string;
        if (f==="name"||f==="email"||f==="password") errs[f]=issue.message;
      }
      setFieldErrors(errs);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/register", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({name,email,password}) });
      const data = await res.json();
      if (res.ok) { setSuccess(true); setTimeout(()=>router.push("/login"),1500); }
      else if (res.status===409) { setFieldErrors({email:data.error||"El correo ya está en uso"}); }
      else {
        const f = data.field as "name"|"email"|"password"|undefined;
        if (f) setFieldErrors({[f]:data.error});
        else setFieldErrors({email:data.error||"Registro fallido"});
      }
    } catch { setFieldErrors({email:"Error de red. Por favor intenta de nuevo."}); }
    finally { setLoading(false); }
  }

  if (success) {
    return (
      <Box sx={{ minHeight:"calc(100vh - 64px)",display:"flex",alignItems:"center",justifyContent:"center",bgcolor:"background.default",py:6,px:2 }}>
        <Paper data-testid="register-success" elevation={0} sx={{ textAlign:"center",p:5,borderRadius:"20px",border:"1px solid",borderColor:"divider",maxWidth:400,width:"100%" }}>
          <CheckCircleOutlineIcon sx={{ fontSize:64,color:"success.main",mb:2 }}/>
          <Typography variant="h6" sx={{ fontWeight:700,mb:1 }}>¡Cuenta creada!</Typography>
          <Typography variant="body2" sx={{ color:"text.secondary" }}>Redirigiendo para iniciar sesión…</Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight:"calc(100vh - 64px)",display:"flex",alignItems:"center",justifyContent:"center",bgcolor:"background.default",py:6,px:2 }}>
      <Paper elevation={0} sx={{ width:"100%",maxWidth:440,borderRadius:"20px",border:"1px solid",borderColor:"divider",p:{xs:3,sm:5} }}>
        <Box sx={{ mb:4 }}>
          <Typography variant="h5" sx={{ fontWeight:800,mb:0.5 }}>Crear cuenta</Typography>
          <Typography variant="body2" sx={{ color:"text.secondary" }}>Únete a BytesStore hoy</Typography>
        </Box>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display:"flex",flexDirection:"column",gap:2.5 }}>
          <Box>
            <TextField
              id="register-name"
              inputProps={{"data-testid":"register-name"}}
              label="Nombre completo"
              value={name}
              onChange={(e)=>setName(e.target.value)}
              fullWidth
              error={!!fieldErrors.name}
              InputProps={{ startAdornment:<InputAdornment position="start"><PersonOutlineIcon fontSize="small" sx={{color:"text.secondary"}}/></InputAdornment> }}
            />
            {fieldErrors.name && <Typography data-testid="register-error-name" variant="caption" color="error" sx={{mt:0.5,display:"block"}}>{fieldErrors.name}</Typography>}
          </Box>
          <Box>
            <TextField
              id="register-email"
              inputProps={{"data-testid":"register-email"}}
              label="Correo electrónico"
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              fullWidth
              error={!!fieldErrors.email}
              InputProps={{ startAdornment:<InputAdornment position="start"><EmailOutlinedIcon fontSize="small" sx={{color:"text.secondary"}}/></InputAdornment> }}
            />
            {fieldErrors.email && <Typography data-testid="register-error-email" variant="caption" color="error" sx={{mt:0.5,display:"block"}}>{fieldErrors.email}</Typography>}
          </Box>
          <Box>
            <TextField
              id="register-password"
              inputProps={{"data-testid":"register-password"}}
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
              fullWidth
              error={!!fieldErrors.password}
              helperText={!fieldErrors.password ? "Mínimo 8 caracteres" : undefined}
              InputProps={{ startAdornment:<InputAdornment position="start"><LockOutlinedIcon fontSize="small" sx={{color:"text.secondary"}}/></InputAdornment> }}
            />
            {fieldErrors.password && <Typography data-testid="register-error-password" variant="caption" color="error" sx={{mt:0.5,display:"block"}}>{fieldErrors.password}</Typography>}
          </Box>
          <Button type="submit" data-testid="register-submit" fullWidth variant="contained" disabled={loading} size="large" sx={{ borderRadius:"10px",py:1.5,mt:0.5 }}>
            {loading ? "Creando cuenta…" : "Crear cuenta"}
          </Button>
        </Box>
        <Divider sx={{ my:3 }}/>
        <Typography variant="body2" align="center" sx={{ color:"text.secondary" }}>
          ¿Ya tienes una cuenta?{" "}
          <Typography component={Link} href="/login" variant="body2" sx={{ color:"secondary.main",fontWeight:700,textDecoration:"none","&:hover":{textDecoration:"underline"} }}>
            Iniciar sesión
          </Typography>
        </Typography>
      </Paper>
    </Box>
  );
}
