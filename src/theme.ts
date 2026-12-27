export const darkTheme = {
  colors: {
    // base game
    nest: '#c379df',
    streets: '#ffe2b3',
    darkhouse: '#ff3768',
    arsenal: '#5860e3',
    lakeside: '#77ffbb',
    pale: '#dedcd2',
    moonlit: '#889aff',
    // extra
    depth: '#db2f76',
    sanctum: '#85e1fe',
    aurum: '#e3c993',
    hallway: '#576af2',
    reflecting: '#fe4174',
  },
}

export type ThemeColor = keyof typeof darkTheme.colors
