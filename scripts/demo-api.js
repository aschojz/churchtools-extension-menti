// Dev-only ChurchTools fixture. Never mounted by vite preview or in the extension ZIP.
export function demoApi(key) {
  const entries = new Map()
  let seq = 10
  const categories = ['surveys', 'archive', 'live'].map((shorty, i) => ({
    shorty,
    name: shorty,
    id: i + 1,
    description: 'Demo',
    customModuleId: 1,
    data: null,
  }))
  const first = {
    title: 'Unser Gemeindetag',
    theme: 0,
    questions: [
      {
        type: 'single',
        text: 'Was soll im Mittelpunkt stehen?',
        options: ['Musik', 'Begegnung', 'Gebet'],
        limit: 1,
        show: false,
        review: false,
      },
      {
        type: 'cloud',
        text: 'Was macht unseren Gemeindetag besonders?',
        options: [],
        limit: 1,
        show: true,
        review: false,
      },
      {
        type: 'scale',
        text: 'Wie sehr freust du dich auf den Gemeindetag?',
        options: [],
        limit: 1,
        show: false,
        review: false,
      },
    ],
  }
  const seeds = [
    first,
    {
      ...first,
      title: 'Rückblick im Mitarbeitendenteam',
      theme: 1,
      questions: [
        { ...first.questions[2], text: 'Wie zufrieden bist du mit unserer Zusammenarbeit?' },
        { ...first.questions[1], text: 'Was nehmen wir ins nächste Jahr mit?' },
      ],
    },
    {
      ...first,
      title: 'Ideen für die Jugendfreizeit',
      theme: 2,
      questions: [
        {
          ...first.questions[0],
          type: 'multi',
          text: 'Was möchtest du ausprobieren?',
          options: ['Klettern', 'Kanufahren', 'Musikworkshop', 'Lagerfeuer'],
          limit: 2,
        },
      ],
    },
  ]
  for (const seed of seeds) entries.set(++seq, { id: seq, dataCategoryId: 1, value: JSON.stringify(seed) })
  return {
    name: 'menti-dev-example',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const path = req.url.split('?')[0]
        const send = (data, status = 200) => {
          res.statusCode = status
          res.setHeader('content-type', 'application/json')
          res.setHeader('cache-control', 'no-store')
          res.end(JSON.stringify({ data }))
        }
        if (path === '/custommodules/' + key) return send({ id: 1, shorty: key })
        if (path === '/whoami') return send({ id: 1 })
        if (path === '/permissions/global')
          return send({
            [key]: {
              'view custom data': [-1],
              'edit custom data': [-1],
              'create custom data': [-1],
              'edit custom category': [-1],
              'create custom category': true,
            },
          })
        if (!path.startsWith('/custommodules/1/customdatacategories')) return next()
        const parts = path.split('/'),
          cat = Number(parts[4]),
          id = Number(parts[6])
        if (req.method === 'GET')
          return send(cat ? [...entries.values()].filter((row) => row.dataCategoryId === cat) : categories)
        let body = ''
        for await (const buf of req) body += buf
        try {
          const value = JSON.parse(body)
          if (parts.length === 5 && req.method === 'PUT') {
            Object.assign(categories[cat - 1], value)
            return send(categories[cat - 1])
          }
          if (parts[5] === 'customdatavalues') {
            const entry = { id: id || ++seq, dataCategoryId: cat, value: value.value }
            entries.set(entry.id, entry)
            return send(entry, id ? 200 : 201)
          }
        } catch {
          return send(null, 400)
        }
        send(null, 404)
      })
    },
  }
}
