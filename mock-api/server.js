const jsonServer = require('json-server');

const server = jsonServer.create();
const router = jsonServer.router('db.json');

server.use(jsonServer.defaults());
server.use(jsonServer.bodyParser);

server.post('/auth/login', (req, res) => {
   const { email, password } = req.body;

   const user = router.db.get('users').find({ email, password }).value();

   if (!user) {
      return res.status(401).json({
         message: 'Invalid email or password',
      });
   }

   const token = `mock-token-${user.id}`;

   const { password: _, ...safeUser } = user;

   return res.json({
      user: safeUser,
      token,
   });
});

server.get('/auth/me', (req, res) => {
   const authHeader = req.headers.authorization;

   if (!authHeader) {
      return res.status(401).json({
         message: 'Authentication required',
      });
   }

   const token = authHeader.replace('Bearer ', '');

   const userId = token.replace('mock-token-', '');

   const user = router.db.get('users').find({ id: userId }).value();

   if (!user || token !== `mock-token-${userId}`) {
      return res.status(401).json({
         message: 'Invalid token',
      });
   }

   const { password: _, ...safeUser } = user;

   return res.json({ user: safeUser });
});

server.get('/check', (req, res) => {
   res.json({ status: 'ok' });
});

server.use(router);

server.listen(3000, '0.0.0.0', () => {
   console.log('Mock API running on port 3000');
});
