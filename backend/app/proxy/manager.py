"""
Anti-Sliv Proxy Manager Integration.
Automatically manages proxy rotation for Gemini API access.
"""

import asyncio
import os
import sys
import json
import logging
from pathlib import Path
from typing import Optional

log = logging.getLogger("antisliv.proxy")

class ProxyManagerIntegration:
    """
    Integrates with Proxy Manager v6.0 for automatic proxy rotation.
    
    Uses the two-phase strategy:
    Phase 1: Free /models endpoint check (no token cost)
    Phase 2: Telegram + Supabase DB check
    Final: One real Gemini request for winner
    """
    
    def __init__(self):
        self._manager = None
        self._is_active = False
        self._monitor_task: Optional[asyncio.Task] = None
        
    async def initialize(self) -> bool:
        """
        Initialize proxy manager and find best proxy.
        Returns True if proxy is active.
        """
        try:
            # Try to import proxy manager
            from app.proxy import ensure_proxy_active, start_proxy_background
            
            result = await ensure_proxy_active()
            if result:
                self._is_active = True
                log.info("Proxy manager initialized successfully")
                
                # Start background monitoring
                self._monitor_task = asyncio.create_task(
                    start_proxy_background()
                )
                return True
            else:
                log.warning("Proxy manager found no working proxy")
                return False
                
        except ImportError:
            log.warning("Proxy manager module not found — running without proxy")
            return False
        except Exception as e:
            log.error(f"Proxy manager init failed: {e}")
            return False
    
    async def shutdown(self):
        """Shutdown proxy manager gracefully."""
        if self._monitor_task:
            self._monitor_task.cancel()
            try:
                await self._monitor_task
            except asyncio.CancelledError:
                pass
        
        try:
            from app.proxy import stop_proxy
            await stop_proxy()
        except ImportError:
            pass
        
        self._is_active = False
        log.info("Proxy manager shut down")
    
    @property
    def is_active(self) -> bool:
        return self._is_active


# Global instance
proxy_manager = ProxyManagerIntegration()
