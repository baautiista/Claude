import { Composition, Folder, Still } from "remotion";
import { duracionTotal } from "./lalinea/tiempos";
import { FPS } from "./marca/guion";
import { Miniatura } from "./lalinea/Miniatura";
import { OrigenNombreLaLinea } from "./lalinea/OrigenNombreLaLinea";
import { ConexionesViariasLaLinea } from "./conexiones/ConexionesViariasLaLinea";
import { MiniaturaConexiones } from "./conexiones/Miniatura";
import { AntiguoHospitalLaLinea } from "./hospital/AntiguoHospitalLaLinea";
import { MiniaturaHospital } from "./hospital/Miniatura";
import { NuevaPaginaFacebook } from "./facebook/NuevaPaginaFacebook";
import { AnuncioWeb } from "./web/AnuncioWeb";
import { duracionTotal as duracionWeb } from "./web/tiempos";
import { CostaLaLinea } from "./costa/CostaLaLinea";
import { duracionTotal as duracionCosta } from "./costa/tiempos";
import { duracionTotal as duracionFacebook } from "./facebook/tiempos";
import { duracionTotal as duracionHospital } from "./hospital/tiempos";
import { duracionTotal as duracionConexiones } from "./conexiones/tiempos";
import { BarChartScene } from "./BarChartScene";
import { CounterScene } from "./CounterScene";
import { DataVideo } from "./DataVideo";
import { PremiosCategoria, duracionPremios } from "./premios/PremiosCategoria";
import { CATEGORIAS } from "./premios/guion";
import { EstacionAutobuses, duracionEstacion } from "./estacion/Estacion";
import { MiniaturaEstacion } from "./estacion/Miniatura";
import { EditorialAvance } from "./editorial/Editorial";
import { MiniaturaEditorial } from "./editorial/Miniatura";
import { duracionTotal as duracionEditorial } from "./editorial/tiempos";
import { EncuestaElectoral, duracionEncuesta } from "./encuesta/EncuestaElectoral";
import { MiniaturaEncuesta } from "./encuesta/Miniatura";
import { VotaCoacCinco } from "./votacoac/VotaCoacCinco";
import { PortadaVotaCoac } from "./votacoac/Portada";
import { duracionTotal as duracionVotaCoac } from "./votacoac/tiempos";
import { CoacGrandes2027 } from "./coac/CoacGrandes2027";
import { PortadaCoac } from "./coac/Portada";
import { duracionTotal as duracionCoac } from "./coac/tiempos";
import { ZbeLaLinea } from "./zbe/ZbeLaLinea";
import { MiniaturaZbe } from "./zbe/Miniatura";
import { duracionTotal as duracionZbe } from "./zbe/tiempos";
import { PlazaConstitucion } from "./plaza/PlazaConstitucion";
import { MiniaturaPlaza } from "./plaza/Miniatura";
import { duracionTotal as duracionPlaza } from "./plaza/tiempos";
import { TitleScene } from "./TitleScene";
import { AlumbradoNavidad, duracionAlumbrado } from "./alumbrado/Alumbrado";
import { MiniaturaAlumbrado } from "./alumbrado/Miniatura";
import { TodoLoQueSeLeOlvidoRobar, duracionRobar } from "./robar/Robar";
import { MiniaturaRobar } from "./robar/Miniatura";
import { CuandoLaLineaLuchoPorAndalucia, duracionAndalucia } from "./andalucia/Andalucia";
import { MiniaturaAndalucia } from "./andalucia/Miniatura";
import { ConSubtitulos, duracionVerguenza, SinSubtitulos } from "./verguenza/Verguenza";
import { MiniaturaVerguenza } from "./verguenza/Miniatura";
import { AmigoInvisibleLinense, duracionAmigo, MiniaturaAmigo } from "./amigo/Amigo";
import { BadenesLaLinea, duracionBadenes, MiniaturaBadenes } from "./badenes/Badenes";
import { CallesLaLinea, duracionCalles, MiniaturaCalles } from "./calles/Calles";
import { DiosaAitana, DiosaAna, DiosaLola, DURACION_DIOSA, DURACION_NINFAS, Ninfas2027 } from "./candidatas/Candidatas";
import { CarnavalDefinitivo, DURACION_DEFINITIVO, MiniaturaDefinitivo } from "./carnaval/Definitivo";
import { duracionMuseo, MiniaturaMuseo, MuseoNavidad } from "./museo/Museo";
import { AparcamientoLaLinea, DATOS_POR_DEFECTO as DATOS_APARCAMIENTO, DURACION_APARCAMIENTO, escenaSuelta, MiniaturaAparcamiento, PIEZAS as PIEZAS_APARCAMIENTO, tramoEscena } from "./aparcamiento/Aparcamiento";
import { esquemaDatos as esquemaAparcamiento } from "./aparcamiento/datos";
import { CarnavalProtagonistas, DURACION_CARNAVAL, MiniaturaCarnaval } from "./carnaval/Carnaval";
import { DronesNavidad, DURACION_DRONES, MiniaturaDrones } from "./drones/Drones";
import { DURACION_PROMO_AMIGO, MiniaturaPromoAmigo, PromoAmigoInvisible } from "./promoamigo/Promo";
import { DURACION_INFOACUERDO, InfoAcuerdoReel, MiniaturaInfoAcuerdo } from "./infoacuerdo/InfoAcuerdoReel";
import { PlenoGibraltar, duracionPleno } from "./pleno/Pleno";
import { NavidadDePelicula, duracionNavidad, FPS_NAVIDAD } from "./navidad2026/NavidadDePelicula";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="InfoAcuerdo">
        <Composition id="InfoAcuerdoReel" component={InfoAcuerdoReel} durationInFrames={DURACION_INFOACUERDO} fps={30} width={1080} height={1920} />
        <Still id="MiniaturaInfoAcuerdoReel" component={MiniaturaInfoAcuerdo} width={1080} height={1920} />
      </Folder>
      <Folder name="Especial-4D">
        <Composition id="CuandoLaLineaLuchoPorAndalucia" component={CuandoLaLineaLuchoPorAndalucia} durationInFrames={duracionAndalucia} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaCuandoLaLineaLuchoPorAndalucia" component={MiniaturaAndalucia} width={1080} height={1920} />
      </Folder>
      <Folder name="Pleno">
        <Composition id="PlenoGibraltarOtro1969" component={PlenoGibraltar} durationInFrames={duracionPleno} fps={FPS} width={1080} height={1920} />
      </Folder>
      <Folder name="Aparcamiento">
        <Composition id="AparcamientoLaLinea" component={AparcamientoLaLinea} schema={esquemaAparcamiento} defaultProps={DATOS_APARCAMIENTO} durationInFrames={DURACION_APARCAMIENTO} fps={FPS} width={1080} height={1920} />
        <Still id="Miniatura" component={MiniaturaAparcamiento} width={1080} height={1920} />
        <Folder name="Aparcamiento-escenas">
          {PIEZAS_APARCAMIENTO.map((pz, i) => {
            const { desde, hasta } = tramoEscena(pz.id);
            return <Composition key={pz.id} id={`Aparcamiento-${i + 1}-${pz.id}`} component={escenaSuelta(pz.id)} schema={esquemaAparcamiento} defaultProps={DATOS_APARCAMIENTO} durationInFrames={hasta - desde} fps={FPS} width={1080} height={1920} />;
          })}
        </Folder>
      </Folder>
      <Folder name="Museo-Navidad">
        <Composition id="MuseoCruzHerreraNavidad" component={MuseoNavidad} durationInFrames={duracionMuseo} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaMuseoCruzHerrera" component={MiniaturaMuseo} width={1080} height={1920} />
      </Folder>
      <Folder name="Carnaval-2027">
        <Still id="MiniaturaCarnavalDefinitivo" component={MiniaturaDefinitivo} width={1080} height={1920} />
        <Composition id="CarnavalDefinitivo" component={CarnavalDefinitivo} durationInFrames={DURACION_DEFINITIVO} fps={FPS} width={1080} height={1920} />
        <Composition id="CarnavalProtagonistas" component={CarnavalProtagonistas} durationInFrames={DURACION_CARNAVAL} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaCarnavalParte1" component={MiniaturaCarnaval} width={1080} height={1920} />
        <Composition id="Ninfas2027" component={Ninfas2027} durationInFrames={DURACION_NINFAS} fps={FPS} width={1080} height={1920} />
        <Composition id="DiosaAitana" component={DiosaAitana} durationInFrames={DURACION_DIOSA} fps={FPS} width={1080} height={1920} />
        <Composition id="DiosaLola" component={DiosaLola} durationInFrames={DURACION_DIOSA} fps={FPS} width={1080} height={1920} />
        <Composition id="DiosaAna" component={DiosaAna} durationInFrames={DURACION_DIOSA} fps={FPS} width={1080} height={1920} />
      </Folder>
      <Folder name="Drones-Navidad">
        <Composition id="DronesNavidad" component={DronesNavidad} durationInFrames={DURACION_DRONES} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaDronesNavidad" component={MiniaturaDrones} width={1080} height={1920} />
      </Folder>
      <Folder name="Promo-Amigo-Invisible">
        <Composition id="PromoAmigoInvisible" component={PromoAmigoInvisible} durationInFrames={DURACION_PROMO_AMIGO} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaPromoAmigoInvisible" component={MiniaturaPromoAmigo} width={1080} height={1920} />
      </Folder>
      <Folder name="Calles">
        <Composition id="CallesLaLinea" component={CallesLaLinea} durationInFrames={duracionCalles} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaCallesLaLinea" component={MiniaturaCalles} width={1080} height={1920} />
      </Folder>
      <Folder name="Badenes">
        <Composition id="BadenesLaLinea" component={BadenesLaLinea} durationInFrames={duracionBadenes} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaLosBadenesDeLaLinea" component={MiniaturaBadenes} width={1080} height={1920} />
      </Folder>
      <Folder name="Amigo-Invisible">
        <Composition id="AmigoInvisibleLinense" component={AmigoInvisibleLinense} durationInFrames={duracionAmigo} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaAmigoInvisibleLinense" component={MiniaturaAmigo} width={1080} height={1920} />
      </Folder>
      <Folder name="Opinion-animada">
        <Composition id="QuizasElProblemaNoEsGibraltar" component={ConSubtitulos} durationInFrames={duracionVerguenza} fps={FPS} width={1080} height={1920} />
        <Composition id="QuizasElProblemaNoEsGibraltarSinSubtitulos" component={SinSubtitulos} durationInFrames={duracionVerguenza} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaQuizasElProblemaNoEsGibraltar" component={MiniaturaVerguenza} width={1080} height={1920} />
        <Composition id="TodoLoQueSeLeOlvidoRobar" component={TodoLoQueSeLeOlvidoRobar} durationInFrames={duracionRobar} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaTodoLoQueSeLeOlvidoRobar" component={MiniaturaRobar} width={1080} height={1920} />
      </Folder>
      <Folder name="Navidad">
        <Composition id="NavidadDePelicula2026" component={NavidadDePelicula} durationInFrames={duracionNavidad} fps={FPS_NAVIDAD} width={1080} height={1920} />
      </Folder>
      <Folder name="Documentales">
        <Composition id="AlumbradoNavidadLaLinea" component={AlumbradoNavidad} durationInFrames={duracionAlumbrado} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaAlumbradoNavidadLaLinea" component={MiniaturaAlumbrado} width={1080} height={1920} />
      </Folder>
      <Folder name="Costa">
        <Composition
          id="RellenosYPuertosLaLinea"
          component={CostaLaLinea}
          durationInFrames={duracionCosta()}
          fps={FPS}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Marca">
        <Composition
          id="AnuncioWeb"
          component={AnuncioWeb}
          durationInFrames={duracionWeb()}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="NuevaPaginaFacebook"
          component={NuevaPaginaFacebook}
          durationInFrames={duracionFacebook()}
          fps={FPS}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Ciudad">
        <Composition
          id="AntiguoHospitalLaLinea"
          component={AntiguoHospitalLaLinea}
          durationInFrames={duracionHospital()}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Still id="MiniaturaAntiguoHospitalLaLinea" component={MiniaturaHospital} width={1080} height={1920} />
      </Folder>
      <Folder name="Premios-InfoLinense-2026">
        {CATEGORIAS.map((c) => (
          <Composition
            key={c.slug}
            id={`Premios-${c.slug}`}
            component={PremiosCategoria}
            defaultProps={{ slug: c.slug }}
            durationInFrames={duracionPremios(c.slug)}
            fps={FPS}
            width={1080}
            height={1920}
          />
        ))}
      </Folder>
      <Folder name="Reportajes">
        <Composition id="EstacionAutobusesLaLinea" component={EstacionAutobuses} durationInFrames={duracionEstacion()} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaEstacionAutobusesLaLinea" component={MiniaturaEstacion} width={1080} height={1920} />
      </Folder>
      <Folder name="Opinion">
        <Composition id="EditorialAvanceLaLinea" component={EditorialAvance} durationInFrames={duracionEditorial()} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaEditorialAvanceLaLinea" component={MiniaturaEditorial} width={1080} height={1920} />
      </Folder>
      <Folder name="Encuestas">
        <Composition id="EncuestaElectoralLaLinea" component={EncuestaElectoral} durationInFrames={duracionEncuesta()} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaEncuestaElectoralLaLinea" component={MiniaturaEncuesta} width={1080} height={1920} />
      </Folder>
      <Folder name="VotaCOAC">
        <Composition id="VotaCoacCincoDelPublico" component={VotaCoacCinco} durationInFrames={duracionVotaCoac()} fps={FPS} width={1080} height={1920} />
        <Still id="PortadaVotaCoac" component={PortadaVotaCoac} width={1080} height={1920} />
      </Folder>
      <Folder name="Carnavalinense">
        <Composition id="CoacGrandes2027" component={CoacGrandes2027} durationInFrames={duracionCoac()} fps={FPS} width={1080} height={1920} />
        <Still id="PortadaCoacGrandes2027" component={PortadaCoac} width={1080} height={1920} />
      </Folder>
      <Folder name="Movilidad">
        <Composition id="ZbeLaLinea" component={ZbeLaLinea} durationInFrames={duracionZbe()} fps={FPS} width={1080} height={1920} />
        <Still id="MiniaturaZbeLaLinea" component={MiniaturaZbe} width={1080} height={1920} />
      </Folder>
      <Folder name="Urbanismo">
        <Composition
          id="PlazaConstitucionLaLinea"
          component={PlazaConstitucion}
          durationInFrames={duracionPlaza()}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Still id="MiniaturaPlazaConstitucionLaLinea" component={MiniaturaPlaza} width={1080} height={1920} />
        <Composition
          id="ConexionesViariasLaLinea"
          component={ConexionesViariasLaLinea}
          durationInFrames={duracionConexiones()}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Still id="MiniaturaConexionesViariasLaLinea" component={MiniaturaConexiones} width={1080} height={1920} />
      </Folder>
      <Folder name="La-Linea">
        <Composition
          id="OrigenNombreLaLinea"
          component={OrigenNombreLaLinea}
          durationInFrames={duracionTotal()}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Still
          id="MiniaturaOrigenNombreLaLinea"
          component={Miniatura}
          width={1280}
          height={720}
        />
      </Folder>
      <Folder name="Escenas">
        <Composition
          id="Intro"
          component={TitleScene}
          durationInFrames={75}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            title: "Resultados 2026",
            subtitle: "Un año en números",
            accentColor: "#4ADE80",
          }}
        />
        <Composition
          id="Contador"
          component={CounterScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            value: 12480,
            label: "clientes nuevos",
            change: "+38% vs 2025",
            accentColor: "#4ADE80",
          }}
        />
        <Composition
          id="Grafica"
          component={BarChartScene}
          durationInFrames={135}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            title: "Ventas por trimestre",
            unit: "k",
            q1: 120,
            q2: 165,
            q3: 210,
            q4: 290,
            barColor: "#6366F1",
            highlightColor: "#4ADE80",
          }}
        />
      </Folder>
      <Composition
        id="VideoDatos"
        component={DataVideo}
        durationInFrames={330}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
