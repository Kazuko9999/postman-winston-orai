const express = require('express') //express könyvtár meghívása
const path = require('path')
const bp = require('body-parser') //postman body részével kommunikácio

const winston = require('winston')  //winston könyvtár a loggolás miatt
//npm i winston

const logger = winston.createLogger({
    //loggolást végrehalytó változó

    level: 'debug',

    //loggolás formátuma ˇˇˇ
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.json(),
    ),

    //loggolás helye
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'app.log' })

    ]
});


const app = express();  //express könyvtár használata
app.use(bp.json()); //app használya a bodyparser a json-t
app.use((err, req, res, next) => {
    console.error(err.stack) //általános hiba esetén ezt irja ki
    res.status(500).send("hibas a kodod")
});

//Hányas localhost porton legyen elérhető a szerver, és hogy mit csináljon a szerver futtatásakor
app.listen(3000, () => {
    console.log("SZERVER ONLINE CIG")
});

app.get('/', (req, res) => {
    res.send("Hello world")
    logger.info("Get/ Hello world")
})

//használandó tömb, JSON-okat tárol
let tempDB = [
    {
        id: 0,
        name: "Matyi",
        class: "11D"
    },
    {
        id: 1,
        name: "Krisz",
        class: "11D"
    },
    {
        id: 2,
        name: "huamiguel",
        class: "11D"
    }
]

app.get('/student', (req, res) => {
    //postman "get" beállitása, '/' megadja az útvonalat, (req,res) kérés, küldés aka kommunikáció a postman-el
    res.send(tempDB) //postman-ba kiirja a ()-ben lévő elemet
    //HA KI VAN HAGYVA NEM TÖLT  BE
    //logger.info kötelező minden res.send()-nél
    logger.info("Get/students - adatbázis lekérve")
});


//try{} catch{} azért van, hogy hiba esetén kiirja hogy hibavan
app.get('/student/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id);
        //a req.params-al lehet elérni a megadott paramétereket ---('/student/:id')
        const temp = tempDB.find((temp) => temp.id == id)
        //általunk adottt nével hivatkozik a tömbünk elemeire (ezesetben temp)

        if (temp == undefined) {
            res.send("elem nem letezik")
            logger.info("get/student/id - nem létező elem lehívás" + id + ".Elem lehivva")
        }
        else {
            res.send(temp)
            logger.info("get/student/id - " + id + ". elem lehibba")
        }
    } catch (err) {
        next(err)
    }
})
//budos c
app.post('/student', (req, res, next) => {
    try {
        const rb = req.body
        //req.body bekéri a postman body részébe írt söveget
        let unArray = []
        if (rb.id == undefined) {
            unArray.push("ID")

        }
        if (rb.name == undefined) {
            unArray.push("Name")
        }

        if (rb.class == undefined) {
            unArray.push("Class")
        }
        if (unArray.length != 0) {
            tempDB.push(rb)
            res.send("SIKERES KÜLDES MO")
            logger.info("post/student/ - Sikeres feltöltés")
        }
        else {
            res.send("Hiányzó elemek: " + unArray.toString())
            logger.info("post/student/ - Sikertelen feltöltés, hiányzó elemek: " + unArray.toString())
        }
    } catch (err) {
        next(err);//a () között van az error utasítása
    }
})
app.post('/student2', (req, res, next) => {
    try {
        const rb = req.body
        const mustKeys = ["id", "name", "class"] // kötelető elemek
        const temp = tempDB.find(temp => temp.id == rb.id)

        if (temp == undefined) {

            let listKeys = []//megadott elemek
            let extraKeys = [] //extra hozzáadott elemek
            let mess = ""; // kiiratás segítés

            Object.keys(rb).forEach(key => {  //request.body-t átalakítja egy array-á ami csak a hozzátartozó kulcsokat tartalmazza
                // a .forEach eldönti hogy kell-e vagy nem
                if (mustKeys.includes(key)) {
                    listKeys.push(key)
                }
                else {
                    extraKeys.push(key)
                }
            });

            // a mustKeys-ből kiválogatja a megadott kulcsot -- ha nem még nincsbenne a listKeys arrayban, akkor belerakja a missingKeys array-ba
            const missingKeys = mustKeys.filter((key) => !listKeys.includes(key))

            //ha vannak hiányzó elemek, akkor a mess változóba berakja az üzenetet
            if (missingKeys.length > 0) {
                mess = mess + "hiányzú kulcsok: " + missingKeys.toString()
            }

            //ha vannak extra és hiányzó elemek, akkor a mess változóba berakja az üzenetet
            if (extraKeys.length > 0) {
                if (missingKeys.length > 0) {
                    mess = mess + "\nExtra kulcsok:  " + extraKeys.toString()
                } else {
                    mess = mess + "Extra kulcsok: " + extraKeys.toString()
                }
            }

            if (extraKeys.length == 0 && missingKeys.length == 0) {
                tempDB.push(rb)
                res.send("Feltőltés SIKERESSSSSSSSSSSSSSSSSSS")
                logger.info("post/student2/ - Sikeres feltöltés: " + rb)
            } else {
                res.send(mess)
                logger.info("post/student2/ - Sikertelen feltöltés: " + mess)
            }

        }
        else {
            res.send("ID foglalt")
            logger.info("post/student/ - már van elem ilyen ID-vel:" + rb.id)
        }
    }
    catch (err) {
        next(err);
    }
})


app.put('/student/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const temp = tempDB.find((temp) => temp.id == id)
        const rb = req.body
        let unArray = []



        if (temp == undefined) {
            res.send("elem nem létezik")
            logger.info("put/student/id - Kicserélendő elem nem létezik:")
        }
        if (rb.id == undefined) {
            unArray.push("ID")

        }
        if (rb.name == undefined) {
            unArray.push("Name")
        }

        if (rb.class == undefined) {
            unArray.push("Class")
        }

        if (unArray.length == 0) {
            tempDB = tempDB.map((temp) => {
                //ugyanugy visszaad egy tömböt, esetenkét máltoztatjuk meg, nem kivonjuk
                if (temp.id == id) {
                    return rb
                }
                else {
                    return temp
                }
            })
            res.send("sikeres valotoztatas")
            logger.info("put/student/id - Sikeres változtatások: " + temp)
        } else {
            res.send("Hiányzó elemek: " + unArray.toString())
            //tömböt toString el tudjuk átalakítani szöveggé "," - vel elválasztva

            logger.info("put/student/id - Hiányzó elemek: " + unArray.toString())
        }
    } catch (err) {
        next(err);
    }
})


app.put('/student2/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const temp = tempDB.find((temp) => temp.id == id)
        const rb = req.body
        const must = ["name", "class"]
        let message = ""
        let list = []
        let extra = []

        if (temp == undefined) {
            res.send("elemento no encontrado")
            logger.info("put/student2/id - Elem nem létezik")

        } else {
            Object.keys(rb).forEach(key => {//végigmegy egy tömböt, megadott elemnéven, és a változások végrahajtásakor arra hivatkozva tudjuk végbe vinni
                if (must.includes(key)) {
                    list.push(key)
                } else { extra.push(key) }
            })
            const missing = must.filter(key => !list.includes(key));

            if (missing.length > 0) {
                message = message + "Elementos faltantes: " + missing.toString()
            }
            if (extra.length > 0) {
                if (message.length > 0) {
                    message = message + "\nElementos adicionales: " + extra.toString()
                }
                message = message + "Elementos adicionales: " + extra.toString()
            }

            if (extra.length == 0 && missing.length == 0) {
                tempDB = tempDB.map((temp) => {
                    if (temp.id == id) {
                        rb.id = id
                        return rb
                    } else {
                        return temp
                    }
                })
                res.send("cambio exitoso")
                logger.info("put/student2/id - Sikeres változtatás: " + temp)
            } else {
                res.send(message)
                logger.info("put/student2/id - Hiányzó/Extra elemek: " + message)
            }

        }
    } catch (err) {
        next(err)
    }

})

app.delete('/student/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id)
        tempDB = tempDB.filter((temp) => temp.id != id)
        //visszaad egy olyan tömböt, amiben nincsenek benne a feltételnek megfelelő elemek(idkmiafasz)

        if (tempDB == undefined) {
            res.send("Elem nem létezik")
            logger.info("delete/student/id - Elem nem létezik")
        }
        res.send("SIKERES TÖRLES S")
        logger.info("put/student2/id - Sikeresen törölt elem")
    } catch (err) {
        next(err)
    }

})


/*postman fontos dolgok
    - be kell állítani mit akarunk csinálni (get,post put delete)
    - helyes útvvonal megadása
    - helyes port megadása
    - body az a szöveges, beviteli eszköz
    - hibaüzenet kiirja hol és mi a probléma
*/