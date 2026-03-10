"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
        color: "text.primary",
      }}
    >
      <Toolbar sx={{ maxWidth: "1280px", width: "100%", mx: "auto", px: { xs: 2, sm: 3 } }}>
        {/* Logo */}
        <Typography
          component={Link}
          href="/"
          variant="h6"
          sx={{
            fontWeight: 800,
            color: "text.primary",
            textDecoration: "none",
            letterSpacing: "-0.5px",
            mr: 4,
            "& span": { color: "secondary.main" },
          }}
        >
          Bytes<span>Store</span>
        </Typography>

        {/* Nav Links */}
        <Box sx={{ display: "flex", gap: 0.5, flexGrow: 1 }}>
          <Button
            component={Link}
            href="/"
            sx={{
              color: "text.secondary",
              fontWeight: 500,
              "&:hover": { color: "text.primary", bgcolor: "action.hover" },
            }}
          >
            Inicio
          </Button>
        </Box>

        {/* Right Actions */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Tooltip title="Carrito">
            <IconButton
              component={Link}
              href="/cart"
              data-testid="navbar-cart"
              sx={{ color: "text.primary" }}
            >
              <ShoppingCartOutlinedIcon />
            </IconButton>
          </Tooltip>

          {session?.user ? (
            <>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: 1 }}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: "primary.main",
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {session.user.name?.charAt(0).toUpperCase()}
                </Avatar>
                <Typography
                  data-testid="navbar-user-name"
                  variant="body2"
                  sx={{ fontWeight: 500, color: "text.primary", display: { xs: "none", sm: "block" } }}
                >
                  {session.user.name}
                </Typography>
              </Box>
              <Tooltip title="Cerrar sesión">
                <IconButton
                  data-testid="navbar-logout"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  size="small"
                  sx={{ color: "text.secondary", ml: 0.5 }}
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <Button
              component={Link}
              href="/login"
              data-testid="navbar-login"
              variant="contained"
              startIcon={<LoginIcon />}
              size="small"
              sx={{
                ml: 1,
                bgcolor: "primary.main",
                borderRadius: "8px",
                px: 2,
              }}
            >
              Iniciar sesión
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
