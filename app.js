const winston = require('winston') //wilson!! LO SIENTO WILSON
//npm i winston
//loggolni lehet 
const logger = winston.createLogger({ //ezen a változón keresztül loggolunk
    // kb == a const app = express() -el
    // 8 szint van
    level: 'debug',
    format: winston.format.combine(
        winston.format.timestamp({
            format:'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.json(),
    ),
    transports: [
        new winston.transports.Console(),  //megadja hova ijra ki a loggolást
        new winston.transports.File({filename: 'app.log'})  //megadja hova rakja a loggokat
        
    ]
});

logger.info("log")
