#!/bin/sh

cat > /usr/share/nginx/html/env-config.js << EOF
window._env_ = {
  REACT_APP_API_URL: '${REACT_APP_API_URL:-http://localhost:3000}'
};
EOF

echo "env-config.js generado: REACT_APP_API_URL=${REACT_APP_API_URL:-http://localhost:3000}"
