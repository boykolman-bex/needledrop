// One song per line: Artist | Title | Year of first release
const PACKS = {
"All-time classics": `
Elvis Presley|Jailhouse Rock|1957
Chuck Berry|Johnny B. Goode|1958
Ben E. King|Stand by Me|1961
The Beatles|Hey Jude|1968
The Rolling Stones|Paint It Black|1966
Aretha Franklin|Respect|1967
Simon & Garfunkel|Bridge over Troubled Water|1970
John Lennon|Imagine|1971
Stevie Wonder|Superstition|1972
Elton John|Rocket Man|1972
ABBA|Dancing Queen|1976
Fleetwood Mac|Dreams|1977
Bee Gees|Stayin' Alive|1977
Michael Jackson|Billie Jean|1982
Toto|Africa|1982
Cyndi Lauper|Time After Time|1983
Prince|Purple Rain|1984
Whitney Houston|I Wanna Dance with Somebody|1987
Madonna|Like a Prayer|1989
Oasis|Wonderwall|1995
Robbie Williams|Angels|1997
Coldplay|Viva la Vida|2008
Adele|Rolling in the Deep|2010
Ed Sheeran|Shape of You|2017
The Weeknd|Blinding Lights|2019
Harry Styles|As It Was|2022
Miley Cyrus|Flowers|2023`,
"Dutch hits": `
Boudewijn de Groot|Het Land van Maas en Waal|1966
Ramses Shaffy|Zing, vecht, huil, bid, lach, werk en bewonder|1971
Golden Earring|Radar Love|1973
Shocking Blue|Venus|1969
Doe Maar|Sinds 1 dag of 2|1981
Doe Maar|De Bom|1982
Het Goede Doel|België|1982
Klein Orkest|Over de muur|1984
André Hazes|Bloed, zweet en tranen|2002
Frank Boeijen Groep|Zwart Wit|1984
De Dijk|Als ze er niet is|1994
Marco Borsato|Dromen zijn bedrog|1994
Guus Meeuwis|Het is een nacht|1995
Acda en de Munnik|Het regent zonnestralen|1998
Volumia!|Hou me vast|1998
BLØF|Zoutelande|2017
Racoon|Oceaan|2012
Nick & Simon|Rosanne|2007
Anouk|Nobody's Wife|1997
Krezip|I Would Stay|2000
Within Temptation|Ice Queen|2000
Kensington|Sorry|2016
Duncan Laurence|Arcade|2019
Davina Michelle|Duurt te lang|2018
Suzan & Freek|Als het avond is|2018
Snelle|Reünie|2019
Goldband|Noodgeval|2021
S10|De diepte|2022`,
"Rock": `
Led Zeppelin|Whole Lotta Love|1969
Deep Purple|Smoke on the Water|1972
Aerosmith|Dream On|1973
Queen|Bohemian Rhapsody|1975
Eagles|Hotel California|1976
AC/DC|Highway to Hell|1979
Pink Floyd|Another Brick in the Wall, Pt. 2|1979
Joan Jett & the Blackhearts|I Love Rock 'n Roll|1981
The Police|Every Breath You Take|1983
Bruce Springsteen|Born in the U.S.A.|1984
Bon Jovi|Livin' on a Prayer|1986
U2|With or Without You|1987
Guns N' Roses|Sweet Child O' Mine|1987
Metallica|Enter Sandman|1991
Nirvana|Smells Like Teen Spirit|1991
Pearl Jam|Alive|1991
Rage Against the Machine|Killing in the Name|1992
Radiohead|Creep|1992
The Cranberries|Zombie|1994
Foo Fighters|Everlong|1997
Red Hot Chili Peppers|Californication|1999
Linkin Park|In the End|2000
The White Stripes|Seven Nation Army|2003
The Killers|Mr. Brightside|2003
Green Day|Boulevard of Broken Dreams|2004
Arctic Monkeys|I Bet You Look Good on the Dancefloor|2005
Kings of Leon|Sex on Fire|2008
Måneskin|I Wanna Be Your Slave|2021`,
"Summer party": `
The Beach Boys|Surfin' U.S.A.|1963
Mungo Jerry|In the Summertime|1970
Bob Marley & The Wailers|Could You Be Loved|1980
Wham!|Club Tropicana|1983
Bryan Adams|Summer of '69|1984
Katrina and the Waves|Walking on Sunshine|1983
Gipsy Kings|Bamboleo|1987
Kaoma|Lambada|1989
Inner Circle|Sweat (A La La La La Long)|1992
Los del Rio|Macarena|1993
Vengaboys|We're Going to Ibiza!|1999
Lou Bega|Mambo No. 5|1999
Shaggy|It Wasn't Me|2000
Las Ketchup|The Ketchup Song|2002
Shakira|Hips Don't Lie|2006
Edward Maya|Stereo Love|2009
Katy Perry|California Gurls|2010
Don Omar|Danza Kuduro|2010
Michel Teló|Ai Se Eu Te Pego|2011
Pharrell Williams|Happy|2013
Mark Ronson|Uptown Funk|2014
OMI|Cheerleader|2012
Justin Timberlake|Can't Stop the Feeling!|2016
Luis Fonsi|Despacito|2017
Dua Lipa|Levitating|2020
Sabrina Carpenter|Espresso|2024`,
"Guilty pleasures": `
Boney M.|Daddy Cool|1976
Village People|Y.M.C.A.|1978
Bonnie Tyler|Total Eclipse of the Heart|1983
Modern Talking|You're My Heart, You're My Soul|1984
Europe|The Final Countdown|1986
Rick Astley|Never Gonna Give You Up|1987
Roxette|The Look|1988
New Kids on the Block|Step by Step|1990
Vanilla Ice|Ice Ice Baby|1990
Ace of Base|All That She Wants|1992
Haddaway|What Is Love|1993
Take That|Back for Good|1995
Spice Girls|Wannabe|1996
Hanson|MMMBop|1997
Aqua|Barbie Girl|1997
Backstreet Boys|Everybody (Backstreet's Back)|1997
Britney Spears|...Baby One More Time|1998
Eiffel 65|Blue (Da Ba Dee)|1998
S Club 7|Reach|2000
Steps|Tragedy|1998
O-Zone|Dragostea Din Tei|2003
Crazy Frog|Axel F|2005
Rihanna|Umbrella|2007
Lady Gaga|Poker Face|2008
Justin Bieber|Baby|2010
Carly Rae Jepsen|Call Me Maybe|2011
One Direction|What Makes You Beautiful|2011
PSY|Gangnam Style|2012`,
"Film & TV": `
Ray Parker Jr.|Ghostbusters|1984
Survivor|Eye of the Tiger|1982
Irene Cara|Flashdance... What a Feeling|1983
Kenny Loggins|Footloose|1984
Huey Lewis & The News|The Power of Love|1985
Berlin|Take My Breath Away|1986
Bill Medley|(I've Had) The Time of My Life|1987
John Travolta|You're the One That I Want|1978
The Rembrandts|I'll Be There for You|1995
Whitney Houston|I Will Always Love You|1992
Bryan Adams|(Everything I Do) I Do It for You|1991
Seal|Kiss from a Rose|1994
Coolio|Gangsta's Paradise|1995
Céline Dion|My Heart Will Go On|1997
Will Smith|Men in Black|1997
Aerosmith|I Don't Want to Miss a Thing|1998
Shirley Bassey|Goldfinger|1964
Eminem|Lose Yourself|2002
Idina Menzel|Let It Go|2013
Wiz Khalifa|See You Again|2015
Lady Gaga|Shallow|2018
Billie Eilish|No Time to Die|2020
Billie Eilish|What Was I Made For?|2023
Kate Bush|Running Up That Hill|1985`,
"Hip-hop & R&B": `
The Sugarhill Gang|Rapper's Delight|1979
Grandmaster Flash & The Furious Five|The Message|1982
Run-D.M.C.|It's Tricky|1986
Salt-N-Pepa|Push It|1987
MC Hammer|U Can't Touch This|1990
House of Pain|Jump Around|1992
Wu-Tang Clan|C.R.E.A.M.|1993
Snoop Dogg|Gin and Juice|1993
Warren G|Regulate|1994
The Notorious B.I.G.|Juicy|1994
2Pac|California Love|1995
Fugees|Killing Me Softly|1996
TLC|No Scrubs|1999
Dr. Dre|Still D.R.E.|1999
Destiny's Child|Say My Name|1999
OutKast|Ms. Jackson|2000
Alicia Keys|Fallin'|2001
50 Cent|In Da Club|2003
Beyoncé|Crazy in Love|2003
Usher|Yeah!|2004
Kanye West|Gold Digger|2005
JAY-Z|Empire State of Mind|2009
Macklemore & Ryan Lewis|Thrift Shop|2012
Drake|Hotline Bling|2015
Kendrick Lamar|HUMBLE.|2017
Travis Scott|SICKO MODE|2018
Lil Nas X|Old Town Road|2018
Kendrick Lamar|Not Like Us|2024`,
"Dance & electronic": `
Donna Summer|I Feel Love|1977
New Order|Blue Monday|1983
Technotronic|Pump Up the Jam|1989
Snap!|Rhythm Is a Dancer|1992
2 Unlimited|No Limit|1993
Corona|The Rhythm of the Night|1993
Robert Miles|Children|1995
Faithless|Insomnia|1995
The Prodigy|Firestarter|1996
Daft Punk|Around the World|1997
Stardust|Music Sounds Better with You|1998
Darude|Sandstorm|1999
Alice DJ|Better Off Alone|1999
ATB|9 PM (Till I Come)|1998
Daft Punk|One More Time|2000
Tiësto|Adagio for Strings|2005
Eric Prydz|Call on Me|2004
Bob Sinclar|World, Hold On|2006
David Guetta|Titanium|2011
Avicii|Levels|2011
Swedish House Mafia|Don't You Worry Child|2012
Martin Garrix|Animals|2013
Avicii|Wake Me Up|2013
Major Lazer|Lean On|2015
The Chainsmokers|Closer|2016
MEDUZA|Piece of Your Heart|2019
Fred again..|Delilah (pull me out of this)|2022`,
"Schlager & après-ski": `
Udo Jürgens|Griechischer Wein|1974
Jürgen Drews|Ein Bett im Kornfeld|1976
Vader Abraham|'t Smurfenlied|1977
Nena|99 Luftballons|1983
Peter Schilling|Major Tom|1982
Falco|Rock Me Amadeus|1985
Opus|Live Is Life|1984
Wolfgang Petry|Wahnsinn|1983
Matthias Reim|Verdammt, ich lieb' dich|1990
DJ Ötzi|Anton aus Tirol|1999
DJ Ötzi|Hey Baby|2000
DJ Ötzi|Ein Stern (der deinen Namen trägt)|2007
Helene Fischer|Atemlos durch die Nacht|2013
Andreas Gabalier|Hulapalu|2015
Snollebollekes|Links Rechts|2015
DJ Robin & Schürze|Layla|2022`,
"Christmas": `
Bing Crosby|White Christmas|1942
Bobby Helms|Jingle Bell Rock|1957
Brenda Lee|Rockin' Around the Christmas Tree|1958
Andy Williams|It's the Most Wonderful Time of the Year|1963
José Feliciano|Feliz Navidad|1970
John Lennon|Happy Xmas (War Is Over)|1971
Slade|Merry Xmas Everybody|1973
Wizzard|I Wish It Could Be Christmas Everyday|1973
Boney M.|Mary's Boy Child|1978
Paul McCartney|Wonderful Christmastime|1979
Wham!|Last Christmas|1984
Band Aid|Do They Know It's Christmas?|1984
Shakin' Stevens|Merry Christmas Everyone|1985
Chris Rea|Driving Home for Christmas|1986
The Pogues|Fairytale of New York|1987
Mariah Carey|All I Want for Christmas Is You|1994
Ariana Grande|Santa Tell Me|2014
Kelly Clarkson|Underneath the Tree|2013
Sia|Snowman|2017`
};
const SONGS = Object.entries(PACKS).flatMap(([pack, t]) => t.trim().split("\n").map(l => {
  const [artist, title, year] = l.split("|"); return { artist, title, year: +year, pack };
}));
