
import { useEffect, useRef, useState } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDocs,
  getDoc,
  where,
  limit
} from "firebase/firestore";

import Marcos, {
  MarcoAvatar,
  MARCOS_DISPONIBLES
} from "./Marcos";

const MEDIA_WORKER_URL =
  "https://liga4vs4-media-api.itenias01.workers.dev";

const MAX_PROFILE_PHOTO_SIZE = 15 * 1024 * 1024;
const PROFILE_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const GRADIENTS = {
  oceano: ["#06152E", "#087CA7"],
  obsidiana: ["#090909", "#414141"],
  carmesi: ["#310B24", "#B21F45"],
  galaxia: ["#160B35", "#7139B8"],
  esmeralda: ["#062C26", "#16866A"],
  fenix: ["#421B08", "#D87819"],
  neon: ["#07313D", "#11B9C9"],
  aurora: ["#28102D", "#A04487"]
};

const PROFILE_SWIPE_THRESHOLD = 70;

export const normalizeNick = (value) =>
  String(value || "")
    .replace(/[\uFEFF\u200B-\u200D\u00A0]/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// Convierte valores de Firestore en texto visible y evita "[object Object]".
const toDisplayText = (value, fallback = "") => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value.map((item) => toDisplayText(item, "")).filter(Boolean).join(", ");
  }
  if (typeof value === "object") {
    const keys = [
      "texto", "text", "descripcion", "description", "contenido",
      "content", "mensaje", "message", "nombre", "nick", "displayName", "value"
    ];
    for (const key of keys) {
      if (value[key] !== undefined && value[key] !== null) {
        return toDisplayText(value[key], fallback);
      }
    }
    try {
      return JSON.stringify(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
};


export default function useActividadPerfil({
  user,
  db,
  setError,
  openMode,
  showCompetitionMenu,
  formatNumber,
  formatPostDate,
  STATS_CSV_URL,
  parsePlayerStatsCSV,
  getPlayerStats
}) {
  // =========================================
  // PERFIL PROPIO
  // =========================================

  const [ownProfile, setOwnProfile] = useState(null);
  const [ownProfileLoading, setOwnProfileLoading] = useState(false);
  const [ownProfileOpen, setOwnProfileOpen] = useState(false);
  const [ownProfileError, setOwnProfileError] = useState("");
  const [ownProfileMessage, setOwnProfileMessage] = useState("");
  const [ownBiographyDraft, setOwnBiographyDraft] = useState("");
  const [ownBiographyEditing, setOwnBiographyEditing] = useState(false);
  const [ownProfileSaving, setOwnProfileSaving] = useState(false);
  const [ownPhotoUploading, setOwnPhotoUploading] = useState(false);
  const [ownGradientSaving, setOwnGradientSaving] = useState(false);
  const [ownAvatarPosition, setOwnAvatarPosition] = useState(null);
  const [ownAvatarDragStart, setOwnAvatarDragStart] = useState(null);
  const [ownAvatarWasDragged, setOwnAvatarWasDragged] = useState(false);
  const [ownAvatarMessage, setOwnAvatarMessage] = useState("");
  const [ownAvatarMessagesDisabled, setOwnAvatarMessagesDisabled] = useState(false);

  // Mensajes aleatorios del avatar flotante.
  useEffect(() => {
    if (!showCompetitionMenu || !ownProfile?.uid || ownAvatarMessagesDisabled) {
      setOwnAvatarMessage("");
      return;
    }

    const greetingName =
      ownProfile?.nick ||
      user?.displayName ||
      user?.email?.split("@")[0] ||
      "jugador";

    const messages = [
      `¡Hola, ${greetingName}!`,
      "psss hey! ¿Puedes verme?",
      "Sabes que puedes modificarme",
      "Tócame 🥵",
      "¿Tú de nuevo, manco? 🙈"
    ];

    let previousIndex = -1;

    const showRandomMessage = () => {
      let nextIndex = Math.floor(Math.random() * messages.length);

      // Evita repetir el mismo mensaje dos veces seguidas.
      if (messages.length > 1 && nextIndex === previousIndex) {
        nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (messages.length - 1))) % messages.length;
      }

      previousIndex = nextIndex;
      setOwnAvatarMessage(messages[nextIndex]);
    };

    showRandomMessage();
    const messageInterval = window.setInterval(showRandomMessage, 10000);

    return () => {
      window.clearInterval(messageInterval);
      setOwnAvatarMessage("");
    };
  }, [showCompetitionMenu, ownProfile?.uid, ownProfile?.nick, user?.displayName, user?.email, ownAvatarMessagesDisabled]);

  // Referencias para distinguir toque y arrastre.
  const ownAvatarDragMovedRef = useRef(false);
  const ownAvatarIgnoreClickRef = useRef(false);

  // =========================================
  // CATÁLOGO Y MARCO DEL PERFIL
  // =========================================

  const [marcosOpen, setMarcosOpen] = useState(false);
  const [marcoSaving, setMarcoSaving] = useState(false);

  // =========================================
  // CATÁLOGO DE OPERADORES
  // =========================================

  const [operatorsOpen, setOperatorsOpen] = useState(false);
  const [operatorsLoading, setOperatorsLoading] = useState(false);
  const [operatorsSaving, setOperatorsSaving] = useState(false);
  const [operatorsList, setOperatorsList] = useState([]);
  const [operatorDraftId, setOperatorDraftId] = useState("");
  const [operatorsError, setOperatorsError] = useState("");

  // =========================================
  // PERFIL PÚBLICO
  // =========================================

  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [selectedPlayerPhoto, setSelectedPlayerPhoto] = useState("");
  const [playerPhotoLoading, setPlayerPhotoLoading] = useState(false);
  const [playerPhotoStatus, setPlayerPhotoStatus] = useState("");
  const [selectedPlayerProfile, setSelectedPlayerProfile] = useState(null);
  const [biographyLikes, setBiographyLikes] = useState(0);
  const [biographyLiked, setBiographyLiked] = useState(false);
  const [biographyLikeBusy, setBiographyLikeBusy] = useState(false);
  const [expandedProfilePhoto, setExpandedProfilePhoto] = useState(false);

  // =========================================
  // VISTAS INDIVIDUALES
  // =========================================

  const [playerView, setPlayerView] = useState("");
  const [playerStats, setPlayerStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");
  const [playerPosts, setPlayerPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState("");

  // =========================================
  // CONTROL DEL GESTO SWIPE
  // =========================================

  const profileSwipeStartRef = useRef(null);

  const resetProfileSwipe = () => {
    profileSwipeStartRef.current = null;
  };

  const isInteractiveProfileElement = (target) => {
    if (!target?.closest) return false;

    return Boolean(
      target.closest(
        "button, input, textarea, select, label, video, a, [role='button']"
      )
    );
  };

  const handleOwnProfileTouchStart = (event) => {
    if (isInteractiveProfileElement(event.target)) {
      profileSwipeStartRef.current = null;
      return;
    }

    const touch = event.touches?.[0];
    if (!touch) return;

    profileSwipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY
    };
  };

  const handleOwnProfileTouchEnd = (event) => {
    const start = profileSwipeStartRef.current;
    profileSwipeStartRef.current = null;

    if (!start || !ownProfile) return;
    if (isInteractiveProfileElement(event.target)) return;

    const touch = event.changedTouches?.[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (
      dx < -PROFILE_SWIPE_THRESHOLD &&
      Math.abs(dx) > Math.abs(dy) * 1.25
    ) {
      openOwnPlayerStats();
    }
  };

  const handlePlayerProfileTouchStart = (event) => {
    if (isInteractiveProfileElement(event.target)) {
      profileSwipeStartRef.current = null;
      return;
    }

    const touch = event.touches?.[0];
    if (!touch) return;

    profileSwipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY
    };
  };

  const handlePlayerProfileTouchEnd = (event) => {
    const start = profileSwipeStartRef.current;
    profileSwipeStartRef.current = null;

    if (!start) return;
    if (isInteractiveProfileElement(event.target)) return;

    const touch = event.changedTouches?.[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (
      dx < -PROFILE_SWIPE_THRESHOLD &&
      Math.abs(dx) > Math.abs(dy) * 1.25
    ) {
      returnToOwnProfileBySwipe();
    }
  };

  // =========================================
  // RESET
  // =========================================

  const resetOwnProfile = () => {
    setOwnProfile(null);
    setOwnProfileOpen(false);
    setMarcosOpen(false);
    setOwnAvatarPosition(null);
    setPlayerView("");
    setSelectedPlayer("");
    setSelectedPlayerPhoto("");
    setSelectedPlayerProfile(null);
    resetProfileSwipe();
  };

  // =========================================
  // PERFIL PÚBLICO DEL JUGADOR
  // =========================================

  const closePlayerMenu = () => {
    setSelectedPlayer("");
    setSelectedPlayerPhoto("");
    setPlayerPhotoLoading(false);
    setPlayerPhotoStatus("");
    setSelectedPlayerProfile(null);
    setExpandedProfilePhoto(false);
  };

  const openPlayerMenu = async (playerName) => {
    setSelectedPlayer(playerName);
    setSelectedPlayerPhoto("");
    setSelectedPlayerProfile(null);
    setPlayerPhotoLoading(true);
    setPlayerPhotoStatus("BUSCANDO PERFIL...");

    try {
      const profilesRef = collection(db, "perfiles_publicos");

      let foundDoc = null;

      const exactQuery = query(
        profilesRef,
        where("nick", "==", playerName),
        limit(2)
      );

      const exactSnapshot = await getDocs(exactQuery);

      if (exactSnapshot.size === 1) {
        foundDoc = exactSnapshot.docs[0];
      } else if (exactSnapshot.size > 1) {
        setPlayerPhotoStatus("NO SE PUDO IDENTIFICAR EL PERFIL");
        return;
      } else {
        const allProfiles = await getDocs(profilesRef);

        const matchesFound = allProfiles.docs.filter((profileDoc) => {
          const data = profileDoc.data();
          return normalizeNick(data.nick) === normalizeNick(playerName);
        });

        if (matchesFound.length === 1) {
          foundDoc = matchesFound[0];
        } else if (matchesFound.length > 1) {
          setPlayerPhotoStatus("NO SE PUDO IDENTIFICAR EL PERFIL");
          return;
        }
      }

      if (!foundDoc) {
        setPlayerPhotoStatus("PERFIL NO ENCONTRADO");
        return;
      }

      const profile = foundDoc.data();
      const photo = String(profile.fotoPerfil || "").trim();

      const profileData = {
        uid: foundDoc.id,
        nick: String(profile.nick || playerName),
        equipo: String(profile.equipo || ""),
        biografia: String(profile.biografia || ""),
        fotoPerfil: photo.startsWith("https://") ? photo : "",
        gradientePerfil: String(profile.gradientePerfil || ""),
        marcoPerfil: String(profile.marcoPerfil || "ninguno"),
        operadorId: String(profile.operadorId || ""),
        operadorNombre: String(profile.operadorNombre || ""),
        operadorDescripcion: String(profile.operadorDescripcion || ""),
        operadorImagenUrl: String(profile.operadorImagenUrl || ""),
        operadorImagenKey: String(profile.operadorImagenKey || "")
      };

      setSelectedPlayerProfile(profileData);
      setSelectedPlayerPhoto(profileData.fotoPerfil);

      if (!photo) {
        setPlayerPhotoStatus("SIN FOTO REGISTRADA");
      } else if (!photo.startsWith("https://")) {
        setPlayerPhotoStatus("URL DE FOTO INVÁLIDA");
      } else {
        setPlayerPhotoStatus("");
      }
    } catch (err) {
      console.error("Error buscando perfil público:", err);
      setPlayerPhotoStatus("ERROR AL BUSCAR PERFIL");
    } finally {
      setPlayerPhotoLoading(false);
    }
  };

  // =========================================
  // SINCRONIZACIÓN EN TIEMPO REAL DEL PERFIL
  // =========================================

  useEffect(() => {
    const profileUid = selectedPlayerProfile?.uid;

    if (!profileUid) return;

    const profileRef = doc(db, "perfiles_publicos", profileUid);

    const unsubscribe = onSnapshot(
      profileRef,
      (snapshot) => {
        if (!snapshot.exists()) return;

        const profile = snapshot.data();
        const photo = String(profile.fotoPerfil || "").trim();

        const updatedProfile = {
          uid: profileUid,
          nick: String(profile.nick || ""),
          equipo: String(profile.equipo || ""),
          biografia: String(profile.biografia || ""),
          fotoPerfil: photo.startsWith("https://") ? photo : "",
          gradientePerfil: String(profile.gradientePerfil || ""),
          marcoPerfil: String(profile.marcoPerfil || "ninguno"),
          operadorId: String(profile.operadorId || ""),
          operadorNombre: String(profile.operadorNombre || ""),
          operadorDescripcion: String(profile.operadorDescripcion || ""),
          operadorImagenUrl: String(profile.operadorImagenUrl || ""),
          operadorImagenKey: String(profile.operadorImagenKey || "")
        };

        setSelectedPlayerProfile((previous) => {
          if (previous?.uid !== profileUid) return previous;

          return {
            ...previous,
            ...updatedProfile
          };
        });

        setSelectedPlayerPhoto(updatedProfile.fotoPerfil);
      },
      (firebaseError) => {
        console.error(
          "Error escuchando los cambios del perfil público:",
          firebaseError
        );
      }
    );

    return () => unsubscribe();
  }, [db, selectedPlayerProfile?.uid]);

  const openPlayerProfile = () => {
    if (!selectedPlayerProfile) {
      setPlayerPhotoStatus("NO SE ENCONTRÓ EL PERFIL DEL JUGADOR");
      return;
    }

    setPlayerView("profile");
    setSelectedPlayer("");
  };

  // =========================================
  // ABRIR PERFIL PÚBLICO PROPIO
  // =========================================

  const openOwnPublicProfile = () => {
    if (!ownProfile) return;

    const publicProfile = {
      uid: ownProfile.uid || user?.uid || "",
      nick: String(
        ownProfile.nick ||
        user?.displayName ||
        user?.email?.split("@")[0] ||
        "JUGADOR"
      ),
      equipo: String(ownProfile.equipo || ""),
      biografia: String(ownProfile.biografia || ""),
      fotoPerfil: String(ownProfile.fotoPerfil || "").startsWith("https://")
        ? String(ownProfile.fotoPerfil)
        : "",
      gradientePerfil: String(ownProfile.gradientePerfil || ""),
      marcoPerfil: String(ownProfile.marcoPerfil || "ninguno"),
      operadorId: String(ownProfile.operadorId || ""),
      operadorNombre: String(ownProfile.operadorNombre || ""),
      operadorDescripcion: String(ownProfile.operadorDescripcion || ""),
      operadorImagenUrl: String(ownProfile.operadorImagenUrl || ""),
      operadorImagenKey: String(ownProfile.operadorImagenKey || "")
    };

    setSelectedPlayer(publicProfile.nick);
    setSelectedPlayerProfile(publicProfile);
    setSelectedPlayerPhoto(publicProfile.fotoPerfil);
    setPlayerPhotoLoading(false);
    setPlayerPhotoStatus("");
    setPlayerView("profile");
    setOwnProfileOpen(false);
    setOwnBiographyEditing(false);
    resetProfileSwipe();
  };

  const returnToOwnProfileBySwipe = async () => {
    if (!user) return;

    setPlayerView("");
    setPlayerStats(null);
    setStatsError("");
    setPlayerPosts([]);
    setPostsError("");
    setExpandedProfilePhoto(false);

    setSelectedPlayer("");
    setSelectedPlayerPhoto("");
    setSelectedPlayerProfile(null);
    setPlayerPhotoStatus("");

    setOwnProfileOpen(true);
    setOwnProfileMessage("");
    setOwnProfileError("");

    if (!ownProfile) {
      await refreshOwnProfile(true);
    }
  };

  // =========================================
  // ESTADÍSTICAS DEL JUGADOR
  // =========================================

  const openPlayerStats = async (requestedNick = "") => {
    const nick = String(
      requestedNick ||
      selectedPlayer ||
      selectedPlayerProfile?.nick ||
      ""
    ).trim();

    if (!nick) return;

    setPlayerView("stats");
    setSelectedPlayer("");
    setStatsLoading(true);
    setStatsError("");
    setPlayerStats(null);

    try {
      const response = await fetch(STATS_CSV_URL, {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(
          `No se pudo descargar el CSV (${response.status}).`
        );
      }

      const csvText = await response.text();
      const allStats = parsePlayerStatsCSV(csvText);
      const stats = getPlayerStats(allStats, nick);

      if (!stats) {
        setStatsError(
          `Todavía no aparecen estadísticas para el nick oficial "${nick}".`
        );
      } else {
        setPlayerStats(stats);
      }
    } catch (err) {
      console.error("Error cargando estadísticas:", err);

      setStatsError(
        err.message ||
        "No se pudieron cargar las estadísticas del jugador."
      );
    } finally {
      setStatsLoading(false);
    }
  };

  // =========================================
  // ABRIR ESTADÍSTICAS DEL PERFIL PROPIO
  // =========================================

  const openOwnPlayerStats = () => {
    if (!ownProfile) return;

    const officialNick = String(ownProfile.nick || "").trim();

    if (!officialNick) {
      setOwnProfileError(
        "TU PERFIL NO TIENE UN NICK OFICIAL PARA CONSULTAR ESTADÍSTICAS."
      );
      return;
    }

    const ownPublicProfile = {
      uid: ownProfile.uid || user?.uid || "",
      nick: officialNick,
      equipo: String(ownProfile.equipo || ""),
      biografia: String(ownProfile.biografia || ""),
      fotoPerfil: String(ownProfile.fotoPerfil || "").startsWith("https://")
        ? String(ownProfile.fotoPerfil)
        : "",
      gradientePerfil: String(ownProfile.gradientePerfil || ""),
      marcoPerfil: String(ownProfile.marcoPerfil || "ninguno"),
      operadorId: String(ownProfile.operadorId || ""),
      operadorNombre: String(ownProfile.operadorNombre || ""),
      operadorDescripcion: String(ownProfile.operadorDescripcion || ""),
      operadorImagenUrl: String(ownProfile.operadorImagenUrl || ""),
      operadorImagenKey: String(ownProfile.operadorImagenKey || "")
    };

    setSelectedPlayerProfile(ownPublicProfile);
    setSelectedPlayerPhoto(ownPublicProfile.fotoPerfil);
    setPlayerPhotoLoading(false);
    setPlayerPhotoStatus("");
    setOwnProfileOpen(false);
    setOwnBiographyEditing(false);
    resetProfileSwipe();

    openPlayerStats(officialNick);
  };

  // =========================================
  // ME GUSTA DE LA BIOGRAFÍA
  // =========================================

  useEffect(() => {
    const profileUid = selectedPlayerProfile?.uid;

    if (!profileUid) {
      setBiographyLikes(0);
      setBiographyLiked(false);
      return;
    }

    const likesRef = collection(
      db,
      "perfiles_publicos",
      profileUid,
      "likes_biografia"
    );

    const unsubscribe = onSnapshot(
      likesRef,
      (snapshot) => {
        setBiographyLikes(snapshot.size);

        setBiographyLiked(
          Boolean(user?.uid) &&
          snapshot.docs.some((likeDoc) => likeDoc.id === user.uid)
        );
      },
      (firebaseError) => {
        console.error(
          "Error cargando los me gusta de la biografía:",
          firebaseError
        );

        setBiographyLikes(0);
        setBiographyLiked(false);
      }
    );

    return () => unsubscribe();
  }, [selectedPlayerProfile?.uid, user?.uid]);

  const toggleBiographyLike = async () => {
    const profileUid = selectedPlayerProfile?.uid;

    if (!profileUid || biographyLikeBusy) return;

    if (!user?.uid) {
      openMode("login");
      return;
    }

    setBiographyLikeBusy(true);

    try {
      const likeRef = doc(
        db,
        "perfiles_publicos",
        profileUid,
        "likes_biografia",
        user.uid
      );

      if (biographyLiked) {
        await deleteDoc(likeRef);
      } else {
        await setDoc(likeRef, {
          uid: user.uid,
          createdAt: new Date().toISOString()
        });
      }
    } catch (firebaseError) {
      console.error(
        "Error actualizando el me gusta de la biografía:",
        firebaseError
      );

      setError(
        "NO SE PUDO REGISTRAR TU ME GUSTA. COMPRUEBA LOS PERMISOS DE FIRESTORE."
      );
    } finally {
      setBiographyLikeBusy(false);
    }
  };

  // =========================================
  // PUBLICACIONES DEL JUGADOR
  // =========================================

  useEffect(() => {
    if (playerView !== "posts" || !selectedPlayerProfile) {
      setPlayerPosts([]);
      setPostsLoading(false);
      setPostsError("");
      return;
    }

    setPostsLoading(true);
    setPostsError("");

    const postsRef = collection(db, "publicaciones");
    const postsQuery = query(postsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const profileUid = selectedPlayerProfile.uid;

        const profileNick = normalizeNick(
          selectedPlayerProfile.nick || selectedPlayer
        );

        const filtered = snapshot.docs
          .map((postDoc) => ({
            id: postDoc.id,
            ...postDoc.data()
          }))
          .filter((post) => {
            if (post.uid && profileUid && post.uid === profileUid) {
              return true;
            }

            return normalizeNick(post.nombre) === profileNick;
          });

        setPlayerPosts(filtered);
        setPostsLoading(false);
        setPostsError("");
      },
      (firebaseError) => {
        console.error("Error cargando publicaciones:", firebaseError);

        setPostsLoading(false);
        setPostsError(
          "No se pudieron cargar las publicaciones. Comprueba los permisos de Firestore."
        );
      }
    );

    return () => unsubscribe();
  }, [playerView, selectedPlayerProfile, selectedPlayer]);

  const openPlayerPosts = () => {
    if (!selectedPlayerProfile) {
      setPlayerPhotoStatus("NO SE ENCONTRÓ EL PERFIL DEL JUGADOR");
      return;
    }

    setPlayerView("posts");
    setSelectedPlayer("");
  };

  const closePlayerView = () => {
    setPlayerView("");
    setPlayerStats(null);
    setStatsError("");
    setPlayerPosts([]);
    setPostsError("");
    closePlayerMenu();
  };

  // =========================================
  // CARGAR PERFIL PROPIO
  // =========================================

  const refreshOwnProfile = async (showLoader = true) => {
    if (!user?.uid) return null;

    if (showLoader) setOwnProfileLoading(true);

    setOwnProfileError("");

    try {
      const playerRef = doc(db, "jugadores", user.uid);
      const playerSnapshot = await getDoc(playerRef);

      if (!playerSnapshot.exists()) {
        setOwnProfile(null);

        setOwnProfileError(
          "TU CUENTA TODAVÍA NO TIENE UN PERFIL DE JUGADOR ASIGNADO."
        );

        return null;
      }

      const data = playerSnapshot.data();

      const profile = {
        uid: user.uid,
        nick: String(data.nick || ""),
        equipo: String(data.equipo || ""),
        estado: String(data.estado || ""),
        biografia: String(data.biografia || ""),
        fotoPerfil: String(data.fotoPerfil || "").startsWith("https://")
          ? String(data.fotoPerfil)
          : "",
        gradientePerfil: String(data.gradientePerfil || ""),
        marcoPerfil: String(data.marcoPerfil || "ninguno"),
        operadorId: String(data.operadorId || ""),
        operadorNombre: String(data.operadorNombre || ""),
        operadorDescripcion: String(data.operadorDescripcion || ""),
        operadorImagenUrl: String(data.operadorImagenUrl || ""),
        operadorImagenKey: String(data.operadorImagenKey || ""),
        marcosDesbloqueados: Array.isArray(data.marcosDesbloqueados)
          ? data.marcosDesbloqueados.filter((id) => typeof id === "string")
          : []
      };

      setOwnProfile(profile);
      setOwnBiographyDraft(profile.biografia);

      if (profile.estado === "ASIGNADO" && profile.nick && profile.equipo) {
        try {
          await setDoc(
            doc(db, "perfiles_publicos", user.uid),
            {
              uid: user.uid,
              nick: profile.nick,
              equipo: profile.equipo,

              ...(Object.prototype.hasOwnProperty.call(data, "fotoPerfil")
                ? { fotoPerfil: profile.fotoPerfil }
                : {}),

              ...(Object.prototype.hasOwnProperty.call(data, "biografia")
                ? { biografia: profile.biografia }
                : {}),

              ...(Object.prototype.hasOwnProperty.call(
                data,
                "gradientePerfil"
              )
                ? { gradientePerfil: profile.gradientePerfil }
                : {}),

              ...(Object.prototype.hasOwnProperty.call(data, "marcoPerfil")
                ? { marcoPerfil: profile.marcoPerfil }
                : {}),

              ...(Object.prototype.hasOwnProperty.call(data, "operadorId")
                ? {
                    operadorId: profile.operadorId,
                    operadorNombre: profile.operadorNombre,
                    operadorDescripcion: profile.operadorDescripcion,
                    operadorImagenUrl: profile.operadorImagenUrl,
                    operadorImagenKey: profile.operadorImagenKey
                  }
                : {}),

              ...(Object.prototype.hasOwnProperty.call(
                data,
                "marcosDesbloqueados"
              )
                ? { marcosDesbloqueados: profile.marcosDesbloqueados }
                : {})
            },
            { merge: true }
          );
        } catch (syncError) {
          console.warn(
            "No se pudo sincronizar el perfil público:",
            syncError
          );
        }
      }

      return profile;
    } catch (profileError) {
      console.error("Error cargando el perfil propio:", profileError);

      setOwnProfileError(
        "NO SE PUDO CARGAR TU PERFIL. COMPRUEBA TU CONEXIÓN Y LOS PERMISOS DE FIRESTORE."
      );

      return null;
    } finally {
      if (showLoader) setOwnProfileLoading(false);
    }
  };

  const openOwnProfile = async () => {
    if (!user) {
      openMode("login");
      return;
    }

    setOwnProfileOpen(true);
    setOwnProfileMessage("");
    setOwnProfileError("");

    await refreshOwnProfile(true);
  };

  useEffect(() => {
    if (user?.uid && showCompetitionMenu) {
      refreshOwnProfile(false);
    }
  }, [user?.uid, showCompetitionMenu]);

  const closeOwnProfile = () => {
    setOwnProfileOpen(false);
    setOwnBiographyEditing(false);
    setOwnProfileError("");
    setOwnProfileMessage("");
    resetProfileSwipe();
  };

  // =========================================
  // ABRIR CATÁLOGO DE MARCOS
  // =========================================

  const openMarcosCatalog = () => {
    if (!user?.uid || !ownProfile) return;

    setOwnProfileError("");
    setOwnProfileMessage("");
    setMarcosOpen(true);
  };

  const closeMarcosCatalog = () => {
    setMarcosOpen(false);
  };

  // =========================================
  // EQUIPAR Y GUARDAR MARCO EN FIREBASE
  // =========================================

  const saveOwnFrame = async (frameId) => {
    if (!user?.uid || !ownProfile || marcoSaving) return;

    const selectedFrame = MARCOS_DISPONIBLES.find(
      (frame) => frame.id === frameId
    );

    if (!selectedFrame) {
      setOwnProfileError("EL MARCO SELECCIONADO NO ES VÁLIDO.");
      return;
    }

    setMarcoSaving(true);
    setOwnProfileError("");
    setOwnProfileMessage("");

    try {
      await updateDoc(doc(db, "jugadores", user.uid), {
        marcoPerfil: selectedFrame.id
      });

      const updatedProfile = {
        ...ownProfile,
        marcoPerfil: selectedFrame.id
      };

      setOwnProfile(updatedProfile);

      if (
        updatedProfile.estado === "ASIGNADO" &&
        updatedProfile.nick &&
        updatedProfile.equipo
      ) {
        await setDoc(
          doc(db, "perfiles_publicos", user.uid),
          {
            uid: user.uid,
            nick: updatedProfile.nick,
            equipo: updatedProfile.equipo,
            marcoPerfil: selectedFrame.id
          },
          { merge: true }
        );
      }

      setOwnProfileMessage(
        selectedFrame.id === "ninguno"
          ? "MARCO RETIRADO CORRECTAMENTE."
          : `MARCO ${selectedFrame.nombre.toUpperCase()} EQUIPADO CORRECTAMENTE.`
      );

      setSelectedPlayerProfile((previous) => {
        if (previous?.uid !== user.uid) return previous;

        return {
          ...previous,
          marcoPerfil: selectedFrame.id
        };
      });
    } catch (saveError) {
      console.error("Error guardando el marco:", saveError);

      setOwnProfileError(
        "NO SE PUDO GUARDAR EL MARCO. COMPRUEBA LOS PERMISOS DE FIRESTORE."
      );
    } finally {
      setMarcoSaving(false);
    }
  };

  // =========================================
  // CATÁLOGO Y EQUIPAMIENTO DE OPERADORES
  // =========================================

  const requestOperatorCatalog = async (action, extra = {}) => {
    if (!user?.uid) throw new Error("INICIA SESIÓN PARA CONTINUAR.");

    const token = await user.getIdToken(true);
    if (!token) throw new Error("NO SE PUDO VALIDAR TU SESIÓN DE FIREBASE.");

    const response = await fetch(MEDIA_WORKER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ action, ...extra })
    });

    const responseText = await response.text();
    let result = {};
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("EL SERVIDOR DEVOLVIÓ UNA RESPUESTA NO VÁLIDA.");
    }

    if (!response.ok || result.success !== true) {
      throw new Error(
        result.error || result.message || `ERROR DEL SERVIDOR (${response.status}).`
      );
    }

    return result;
  };

  const openOperatorsCatalog = async () => {
    if (!user?.uid || !ownProfile) return;

    setOperatorsOpen(true);
    setOperatorsLoading(true);
    setOperatorsError("");
    setOperatorDraftId(ownProfile.operadorId || "");

    try {
      const result = await requestOperatorCatalog("listActiveOperators");
      const rawOperators = Array.isArray(result.operadores)
        ? result.operadores
        : Array.isArray(result.operators)
          ? result.operators
          : Array.isArray(result.data)
            ? result.data
            : [];

      const normalized = rawOperators
        .map((operator) => ({
          id: String(operator.id || operator.operadorId || operator.uid || ""),
          nombre: String(operator.nombre || operator.name || "OPERADOR"),
          descripcion: String(operator.descripcion || operator.description || ""),
          imagenUrl: String(operator.imagenUrl || operator.imageUrl || operator.url || ""),
          imagenKey: String(operator.imagenKey || operator.imageKey || ""),
          activo: operator.activo !== false
        }))
        .filter((operator) => operator.id && operator.activo && operator.imagenUrl.startsWith("https://"));

      setOperatorsList(normalized);
      if (!normalized.length) {
        setOperatorsError("TODAVÍA NO HAY OPERADORES ACTIVOS EN EL CATÁLOGO.");
      }
    } catch (error) {
      console.error("Error cargando el catálogo de operadores:", error);
      setOperatorsError(error.message || "NO SE PUDO CARGAR EL CATÁLOGO.");
    } finally {
      setOperatorsLoading(false);
    }
  };

  const closeOperatorsCatalog = () => {
    if (operatorsSaving) return;
    setOperatorsOpen(false);
    setOperatorsError("");
  };

  const saveOwnOperator = async () => {
    if (!user?.uid || !ownProfile || !operatorDraftId || operatorsSaving) return;

    const selectedOperator = operatorsList.find(
      (operator) => operator.id === operatorDraftId
    );

    if (!selectedOperator) {
      setOperatorsError("SELECCIONA UN OPERADOR DISPONIBLE.");
      return;
    }

    setOperatorsSaving(true);
    setOperatorsError("");
    setOwnProfileMessage("");
    setOwnProfileError("");

    try {
      await requestOperatorCatalog("selectOperator", {
        operadorId: selectedOperator.id
      });

      const operatorFields = {
        operadorId: selectedOperator.id,
        operadorNombre: selectedOperator.nombre,
        operadorDescripcion: selectedOperator.descripcion,
        operadorImagenUrl: selectedOperator.imagenUrl,
        operadorImagenKey: selectedOperator.imagenKey
      };

      const updatedProfile = {
        ...ownProfile,
        ...operatorFields
      };

      setOwnProfile(updatedProfile);

      if (updatedProfile.estado === "ASIGNADO" && updatedProfile.nick && updatedProfile.equipo) {
        await setDoc(
          doc(db, "perfiles_publicos", user.uid),
          {
            uid: user.uid,
            nick: updatedProfile.nick,
            equipo: updatedProfile.equipo,
            ...operatorFields
          },
          { merge: true }
        );
      }

      setSelectedPlayerProfile((previous) => {
        if (previous?.uid !== user.uid) return previous;
        return { ...previous, ...operatorFields };
      });

      setOwnProfileMessage(`OPERADOR ${selectedOperator.nombre.toUpperCase()} EQUIPADO CORRECTAMENTE.`);
      setOperatorsOpen(false);
    } catch (error) {
      console.error("Error equipando el operador:", error);
      setOperatorsError(error.message || "NO SE PUDO EQUIPAR EL OPERADOR.");
    } finally {
      setOperatorsSaving(false);
    }
  };

  const unequipOwnOperator = async () => {
    if (!user?.uid || !ownProfile?.operadorId || operatorsSaving) return;

    const confirmed = window.confirm(
      "¿DESEAS DESEQUIPAR TU OPERADOR ACTUAL?"
    );
    if (!confirmed) return;

    setOperatorsSaving(true);
    setOwnProfileError("");
    setOwnProfileMessage("");

    try {
      await requestOperatorCatalog("deselectOperator");

      const emptyOperatorFields = {
        operadorId: "",
        operadorNombre: "",
        operadorDescripcion: "",
        operadorImagenUrl: "",
        operadorImagenKey: ""
      };

      setOwnProfile((previous) =>
        previous ? { ...previous, ...emptyOperatorFields } : previous
      );

      setSelectedPlayerProfile((previous) => {
        if (previous?.uid !== user.uid) return previous;
        return { ...previous, ...emptyOperatorFields };
      });

      setOperatorDraftId("");
      setOwnProfileMessage("OPERADOR DESEQUIPADO CORRECTAMENTE.");
    } catch (error) {
      console.error("Error desequipando el operador:", error);
      setOwnProfileError(
        error.message || "NO SE PUDO DESEQUIPAR EL OPERADOR."
      );
    } finally {
      setOperatorsSaving(false);
    }
  };

  // =========================================
  // GUARDAR BIOGRAFÍA
  // =========================================

  const saveOwnBiography = async () => {
    if (!user?.uid || !ownProfile) return;

    const biography = String(ownBiographyDraft || "")
      .slice(0, 250)
      .trim();

    setOwnProfileSaving(true);
    setOwnProfileError("");
    setOwnProfileMessage("");

    try {
      await updateDoc(doc(db, "jugadores", user.uid), {
        biografia: biography
      });

      const updated = {
        ...ownProfile,
        biografia: biography
      };

      setOwnProfile(updated);

      if (updated.estado === "ASIGNADO" && updated.nick && updated.equipo) {
        await setDoc(
          doc(db, "perfiles_publicos", user.uid),
          {
            uid: user.uid,
            nick: updated.nick,
            equipo: updated.equipo,
            biografia
          },
          { merge: true }
        );
      }

      setOwnBiographyDraft(biography);
      setOwnBiographyEditing(false);

      setOwnProfileMessage("BIOGRAFÍA ACTUALIZADA CORRECTAMENTE.");
    } catch (saveError) {
      console.error("Error guardando la biografía:", saveError);

      setOwnProfileError(
        "NO SE PUDO GUARDAR LA BIOGRAFÍA. REVISA LOS PERMISOS DE FIRESTORE."
      );
    } finally {
      setOwnProfileSaving(false);
    }
  };

  // =========================================
  // GUARDAR GRADIENTE
  // =========================================

  const saveOwnGradient = async (gradientName) => {
    if (
      !user?.uid ||
      !ownProfile ||
      !GRADIENTS[gradientName] ||
      ownGradientSaving
    ) {
      return;
    }

    setOwnGradientSaving(true);
    setOwnProfileError("");
    setOwnProfileMessage("");

    try {
      await updateDoc(doc(db, "jugadores", user.uid), {
        gradientePerfil: gradientName
      });

      const updated = {
        ...ownProfile,
        gradientePerfil: gradientName
      };

      setOwnProfile(updated);

      if (updated.estado === "ASIGNADO" && updated.nick && updated.equipo) {
        await setDoc(
          doc(db, "perfiles_publicos", user.uid),
          {
            uid: user.uid,
            nick: updated.nick,
            equipo: updated.equipo,
            gradientePerfil: gradientName
          },
          { merge: true }
        );
      }

      setOwnProfileMessage("DISEÑO DE PERFIL ACTUALIZADO.");
    } catch (saveError) {
      console.error("Error guardando el diseño del perfil:", saveError);

      setOwnProfileError(
        "NO SE PUDO GUARDAR EL DISEÑO. REVISA LOS PERMISOS DE FIRESTORE."
      );
    } finally {
      setOwnGradientSaving(false);
    }
  };

  // =========================================
  // SUBIR FOTO PROPIA
  // =========================================

  const uploadOwnProfilePhoto = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || !user) return;

    if (!PROFILE_PHOTO_TYPES.includes(file.type)) {
      setOwnProfileError("FORMATO NO VÁLIDO. USA JPG, PNG O WEBP.");
      return;
    }

    if (file.size > MAX_PROFILE_PHOTO_SIZE) {
      setOwnProfileError("LA FOTO SUPERA EL LÍMITE DE 15 MB.");
      return;
    }

    setOwnPhotoUploading(true);
    setOwnProfileError("");
    setOwnProfileMessage("");

    try {
      const token = await user.getIdToken(true);

      if (!token) {
        throw new Error("Firebase no devolvió un token de sesión.");
      }

      const response = await fetch(MEDIA_WORKER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": file.type,
          Accept: "application/json"
        },
        body: file
      });

      const responseText = await response.text();

      let result = {};

      try {
        result = JSON.parse(responseText);
      } catch {
        // Respuesta no JSON.
      }

      if (
        !response.ok ||
        result.success !== true ||
        !String(result.url || "").startsWith("https://")
      ) {
        throw new Error(
          result.error ||
          result.message ||
          `El servicio de imágenes respondió ${response.status}.`
        );
      }

      await updateDoc(doc(db, "jugadores", user.uid), {
        fotoPerfil: result.url
      });

      const updated = {
        ...ownProfile,
        fotoPerfil: result.url
      };

      setOwnProfile(updated);

      if (updated.estado === "ASIGNADO" && updated.nick && updated.equipo) {
        await setDoc(
          doc(db, "perfiles_publicos", user.uid),
          {
            uid: user.uid,
            nick: updated.nick,
            equipo: updated.equipo,
            fotoPerfil: result.url
          },
          { merge: true }
        );
      }

      setOwnProfileMessage("FOTO DE PERFIL ACTUALIZADA.");
    } catch (uploadError) {
      console.error("Error subiendo la foto de perfil:", uploadError);

      setOwnProfileError(
        uploadError.message || "NO SE PUDO SUBIR LA FOTO DE PERFIL."
      );
    } finally {
      setOwnPhotoUploading(false);
    }
  };

  // =========================================
  // CONTROL DEL AVATAR FLOTANTE
  // =========================================

  const handleOwnAvatarPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;

    const rect = event.currentTarget.getBoundingClientRect();

    ownAvatarDragMovedRef.current = false;
    ownAvatarIgnoreClickRef.current = false;

    event.currentTarget.setPointerCapture?.(event.pointerId);

    setOwnAvatarDragStart({
      x: event.clientX,
      y: event.clientY,
      left: rect.left,
      top: rect.top
    });

    setOwnAvatarWasDragged(false);
  };

  const handleOwnAvatarPointerMove = (event) => {
    if (!ownAvatarDragStart) return;

    const dx = event.clientX - ownAvatarDragStart.x;
    const dy = event.clientY - ownAvatarDragStart.y;

    if (Math.abs(dx) + Math.abs(dy) > 7) {
      ownAvatarDragMovedRef.current = true;
      setOwnAvatarWasDragged(true);
    }

    if (!ownAvatarDragMovedRef.current) return;

    const left = Math.max(
      8,
      Math.min(
        window.innerWidth - 68,
        ownAvatarDragStart.left + dx
      )
    );

    const top = Math.max(
      8,
      Math.min(
        window.innerHeight - 68,
        ownAvatarDragStart.top + dy
      )
    );

    setOwnAvatarPosition({
      left,
      top
    });
  };

  const handleOwnAvatarPointerUp = () => {
    const wasDragged = ownAvatarDragMovedRef.current;

    setOwnAvatarDragStart(null);

    if (wasDragged) {
      // Evita que el clic generado al terminar el arrastre
      // abra accidentalmente el perfil.
      ownAvatarIgnoreClickRef.current = true;
    }
  };

  const handleOwnAvatarPointerCancel = () => {
    ownAvatarDragMovedRef.current = false;
    ownAvatarIgnoreClickRef.current = false;
    setOwnAvatarDragStart(null);
  };

  const handleOwnAvatarClick = () => {
    if (ownAvatarIgnoreClickRef.current) {
      ownAvatarIgnoreClickRef.current = false;
      ownAvatarDragMovedRef.current = false;
      return;
    }

    openOwnProfile();
  };

  // =========================================
  // FOTO AMPLIADA
  // =========================================

  const renderExpandedProfilePhoto = () => {
    if (!expandedProfilePhoto || !selectedPlayerProfile?.fotoPerfil) {
      return null;
    }

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Foto de ${selectedPlayerProfile.nick || selectedPlayer}`}
        onClick={() => setExpandedProfilePhoto(false)}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 10050,
          display: "grid",
          placeItems: "center",
          padding: "24px",
          background: "rgba(0,0,0,.94)",
          cursor: "zoom-out"
        }}
      >
        <button
          type="button"
          onClick={() => setExpandedProfilePhoto(false)}
          aria-label="Cerrar foto ampliada"
          style={{
            position: "absolute",
            top: "max(18px, env(safe-area-inset-top))",
            right: "18px",
            width: "42px",
            height: "42px",
            border: "1px solid rgba(0,217,255,.45)",
            borderRadius: "50%",
            background: "rgba(5,20,35,.9)",
            color: "#fff",
            fontSize: "27px",
            cursor: "pointer"
          }}
        >
          ×
        </button>

        <img
          src={selectedPlayerProfile.fotoPerfil}
          alt={selectedPlayerProfile.nick || selectedPlayer}
          onClick={(event) => event.stopPropagation()}
          style={{
            display: "block",
            maxWidth: "min(92vw, 720px)",
            maxHeight: "82vh",
            width: "auto",
            height: "auto",
            objectFit: "contain",
            borderRadius: "14px",
            border: "1px solid rgba(0,217,255,.45)",
            boxShadow: "0 0 35px rgba(0,217,255,.18)"
          }}
        />

        <p
          style={{
            position: "absolute",
            bottom: "max(18px, env(safe-area-inset-bottom))",
            left: "16px",
            right: "16px",
            margin: 0,
            color: "#D5E0EA",
            textAlign: "center",
            fontWeight: 800,
            letterSpacing: "1px"
          }}
        >
          {selectedPlayerProfile.nick || selectedPlayer}
        </p>
      </div>
    );
  };

  // =========================================
  // PERFIL PROPIO
  // =========================================

  const renderOwnProfile = () => {
    if (!ownProfileOpen) return null;

    const gradient =
      GRADIENTS[ownProfile?.gradientePerfil] || GRADIENTS.oceano;

    const displayName =
      ownProfile?.nick ||
      user?.displayName ||
      user?.email?.split("@")[0] ||
      "JUGADOR";

    return (
      <>
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mi perfil"
          onClick={closeOwnProfile}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10040,
            display: "grid",
            placeItems: "center",
            padding: "14px",
            background: "rgba(0,0,0,.82)",
            backdropFilter: "blur(7px)"
          }}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleOwnProfileTouchStart}
            onTouchEnd={handleOwnProfileTouchEnd}
            style={{
              width: "min(100%, 560px)",
              maxHeight: "92vh",
              overflowY: "auto",
              boxSizing: "border-box",
              padding: "22px 18px 26px",
              borderRadius: "18px",
              border: "1px solid rgba(0,217,255,.42)",
              background: `linear-gradient(145deg, ${gradient[0]}, #050B13 72%, ${gradient[1]})`,
              boxShadow: "0 0 36px rgba(0,217,255,.16)",
              color: "#fff",
              touchAction: "pan-y"
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                marginBottom: "18px"
              }}
            >
              <div>
                <small
                  style={{
                    color: "#00D9FF",
                    fontWeight: 900,
                    letterSpacing: "1.4px"
                  }}
                >
                  LIGA4VS4 · CUENTA
                </small>

                <h2
                  style={{
                    margin: "5px 0 0",
                    fontSize: "22px"
                  }}
                >
                  MI PERFIL
                </h2>
              </div>

              <button
                type="button"
                onClick={closeOwnProfile}
                aria-label="Cerrar perfil"
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  border: "1px solid rgba(0,217,255,.35)",
                  background: "rgba(0,0,0,.35)",
                  color: "#fff",
                  fontSize: "24px",
                  cursor: "pointer"
                }}
              >
                ×
              </button>
            </div>

            {!ownProfileLoading && ownProfile && (
              <div
                style={{
                  marginBottom: "14px",
                  padding: "8px 12px",
                  borderRadius: "9px",
                  border: "1px solid rgba(0,217,255,.12)",
                  background: "rgba(0,217,255,.035)",
                  textAlign: "center",
                  color: "#6F8A9E",
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: ".8px"
                }}
              >
                ← DESLIZA HACIA LA IZQUIERDA PARA VER TUS ESTADÍSTICAS
              </div>
            )}

            {ownProfileLoading && (
              <div className="matches-state">
                <span className="matches-spinner" />
                <p>CARGANDO TU PERFIL...</p>
              </div>
            )}

            {!ownProfileLoading && ownProfile && (
              <>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    padding: "18px 12px",
                    borderRadius: "15px",
                    background: "rgba(0,0,0,.25)",
                    border: "1px solid rgba(255,255,255,.1)"
                  }}
                >
                  <div
                    style={{
                      width: "150px",
                      height: "150px",
                      display: "grid",
                      placeItems: "center"
                    }}
                  >
                    <MarcoAvatar
                      frameId={ownProfile.marcoPerfil || "ninguno"}
                      photoUrl={ownProfile.fotoPerfil || ""}
                      playerName={displayName}
                      size={146}
                    />
                  </div>

                  <h3
                    style={{
                      margin: "14px 0 4px",
                      fontSize: "23px",
                      textAlign: "center"
                    }}
                  >
                    {displayName}
                  </h3>

                  <strong
                    style={{
                      color: "#00D9FF",
                      fontSize: "12px",
                      letterSpacing: ".7px"
                    }}
                  >
                    {ownProfile.equipo || "EQUIPO PENDIENTE"}
                  </strong>

                  <small
                    style={{
                      color: "#AABBCB",
                      marginTop: "7px"
                    }}
                  >
                    {ownProfile.estado === "ASIGNADO"
                      ? "JUGADOR ASIGNADO"
                      : "CUENTA REGISTRADA"}
                  </small>

                  <button
                    type="button"
                    onClick={openMarcosCatalog}
                    disabled={marcoSaving}
                    style={{
                      width: "100%",
                      maxWidth: "260px",
                      marginTop: "16px",
                      padding: "12px 15px",
                      borderRadius: "9px",
                      border: "1px solid rgba(54,186,255,.7)",
                      background: "linear-gradient(135deg,rgba(0,145,210,.24),rgba(0,65,110,.3))",
                      color: "#65D4FF",
                      fontSize: "12px",
                      fontWeight: 1000,
                      letterSpacing: "1px",
                      cursor: "pointer",
                      boxShadow: "0 0 16px rgba(0,174,255,.12)"
                    }}
                  >
                    ✧ CAMBIAR MARCO
                  </button>

                  <small
                    style={{
                      marginTop: "7px",
                      color: "#8298AA",
                      fontSize: "10px"
                    }}
                  >
                    MARCO ACTUAL:{" "}
                    {MARCOS_DISPONIBLES.find(
                      (frame) =>
                        frame.id === (ownProfile.marcoPerfil || "ninguno")
                    )?.nombre || "Sin marco"}
                  </small>
                  <button
                    type="button"
                    onClick={openOperatorsCatalog}
                    disabled={operatorsLoading || operatorsSaving}
                    style={{
                      width: "100%",
                      maxWidth: "260px",
                      marginTop: "12px",
                      padding: "12px 15px",
                      borderRadius: "9px",
                      border: "1px solid rgba(255,190,65,.7)",
                      background: "linear-gradient(135deg,rgba(160,105,20,.28),rgba(65,42,8,.35))",
                      color: "#FFD36A",
                      fontSize: "12px",
                      fontWeight: 1000,
                      letterSpacing: "1px",
                      cursor: "pointer",
                      boxShadow: "0 0 16px rgba(255,190,65,.10)"
                    }}
                  >
                    {operatorsLoading ? "CARGANDO OPERADORES..." : "⚔ ELEGIR OPERADOR"}
                  </button>

                  {ownProfile.operadorNombre && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "9px",
                        marginTop: "12px",
                        padding: "8px 11px",
                        borderRadius: "10px",
                        border: "1px solid rgba(255,190,65,.25)",
                        background: "rgba(255,190,65,.06)",
                        maxWidth: "260px",
                        width: "100%",
                        boxSizing: "border-box"
                      }}
                    >
                      {ownProfile.operadorImagenUrl && (
                        <img
                          src={ownProfile.operadorImagenUrl}
                          alt={ownProfile.operadorNombre}
                          style={{ width: "38px", height: "38px", objectFit: "contain" }}
                        />
                      )}
                      <span style={{ textAlign: "left", minWidth: 0 }}>
                        <small style={{ display: "block", color: "#AABBCB", fontSize: "9px" }}>OPERADOR EQUIPADO</small>
                        <strong style={{ display: "block", color: "#FFD36A", fontSize: "11px" }}>{ownProfile.operadorNombre}</strong>
                      </span>
                    </div>
                  )}

                  {ownProfile.operadorNombre && (
                    <button
                      type="button"
                      onClick={unequipOwnOperator}
                      disabled={operatorsSaving}
                      style={{
                        width: "100%",
                        maxWidth: "260px",
                        marginTop: "9px",
                        padding: "11px 14px",
                        borderRadius: "9px",
                        border: "1px solid rgba(255,85,105,.65)",
                        background: "linear-gradient(135deg,rgba(150,25,45,.3),rgba(65,10,20,.42))",
                        color: "#FF8292",
                        fontSize: "11px",
                        fontWeight: 1000,
                        letterSpacing: "1px",
                        cursor: operatorsSaving ? "wait" : "pointer",
                        opacity: operatorsSaving ? 0.65 : 1
                      }}
                    >
                      {operatorsSaving ? "DESEQUIPANDO..." : "DESEQUIPAR OPERADOR"}
                    </button>
                  )}
                </div>

                <div
                  style={{
                    marginTop: "18px",
                    padding: "16px",
                    borderRadius: "13px",
                    background: "rgba(0,0,0,.28)",
                    border: "1px solid rgba(255,255,255,.1)"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      marginBottom: "12px"
                    }}
                  >
                    <strong
                      style={{
                        color: "#00D9FF",
                        letterSpacing: "1px",
                        fontSize: "13px"
                      }}
                    >
                      FOTO DE PERFIL
                    </strong>

                    <small style={{ color: "#8EA6BA" }}>
                      JPG · PNG · WEBP
                    </small>
                  </div>

                  <label
                    htmlFor="own-profile-photo"
                    style={{
                      display: "block",
                      textAlign: "center",
                      padding: "12px",
                      borderRadius: "9px",
                      border: "1px solid rgba(0,217,255,.5)",
                      background: "rgba(0,217,255,.1)",
                      color: "#DDF9FF",
                      fontWeight: 900,
                      fontSize: "12px",
                      cursor: ownPhotoUploading ? "wait" : "pointer"
                    }}
                  >
                    {ownPhotoUploading
                      ? "SUBIENDO FOTO..."
                      : "📷 CAMBIAR FOTO DE PERFIL"}
                  </label>

                  <input
                    id="own-profile-photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={uploadOwnProfilePhoto}
                    disabled={ownPhotoUploading}
                    style={{ display: "none" }}
                  />

                  <small
                    style={{
                      display: "block",
                      color: "#8298AA",
                      textAlign: "center",
                      marginTop: "8px"
                    }}
                  >
                    Tamaño máximo: 15 MB
                  </small>
                </div>

                <div
                  style={{
                    marginTop: "14px",
                    padding: "16px",
                    borderRadius: "13px",
                    background: "rgba(0,0,0,.28)",
                    border: "1px solid rgba(255,255,255,.1)"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      marginBottom: "10px"
                    }}
                  >
                    <strong
                      style={{
                        color: "#00D9FF",
                        letterSpacing: "1px",
                        fontSize: "13px"
                      }}
                    >
                      BIOGRAFÍA
                    </strong>

                    {!ownBiographyEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setOwnBiographyDraft(ownProfile.biografia || "");
                          setOwnBiographyEditing(true);
                        }}
                        style={{
                          border: "1px solid rgba(0,217,255,.4)",
                          borderRadius: "7px",
                          background: "rgba(0,217,255,.1)",
                          color: "#00D9FF",
                          padding: "7px 10px",
                          fontSize: "11px",
                          fontWeight: 900
                        }}
                      >
                        EDITAR
                      </button>
                    )}
                  </div>

                  {ownBiographyEditing ? (
                    <>
                      <textarea
                        value={ownBiographyDraft}
                        onChange={(event) =>
                          setOwnBiographyDraft(
                            event.target.value.slice(0, 250)
                          )
                        }
                        maxLength={250}
                        rows={4}
                        placeholder="Escribe algo sobre ti..."
                        style={{
                          width: "100%",
                          boxSizing: "border-box",
                          resize: "vertical",
                          borderRadius: "9px",
                          border: "1px solid rgba(0,217,255,.35)",
                          background: "rgba(2,8,15,.85)",
                          color: "#fff",
                          padding: "12px",
                          font: "inherit",
                          fontSize: "14px",
                          outline: "none"
                        }}
                      />

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "8px",
                          marginTop: "9px"
                        }}
                      >
                        <small style={{ color: "#8298AA" }}>
                          {ownBiographyDraft.length}/250
                        </small>

                        <div
                          style={{
                            display: "flex",
                            gap: "8px"
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOwnBiographyDraft(
                                ownProfile.biografia || ""
                              );
                              setOwnBiographyEditing(false);
                            }}
                            style={{
                              padding: "9px 12px",
                              borderRadius: "8px",
                              border: "1px solid rgba(255,255,255,.2)",
                              background: "transparent",
                              color: "#B8C7D5",
                              fontWeight: 800
                            }}
                          >
                            CANCELAR
                          </button>

                          <button
                            type="button"
                            onClick={saveOwnBiography}
                            disabled={ownProfileSaving}
                            style={{
                              padding: "9px 13px",
                              borderRadius: "8px",
                              border: 0,
                              background: "#00AFCB",
                              color: "#001018",
                              fontWeight: 900
                            }}
                          >
                            {ownProfileSaving ? "GUARDANDO..." : "GUARDAR"}
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p
                      style={{
                        margin: 0,
                        color: ownProfile.biografia
                          ? "#DCE7F0"
                          : "#8197AA",
                        fontSize: "14px",
                        lineHeight: 1.65,
                        whiteSpace: "pre-wrap"
                      }}
                    >
                      {ownProfile.biografia ||
                        "Todavía no has escrito una biografía."}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    marginTop: "14px",
                    padding: "16px",
                    borderRadius: "13px",
                    background: "rgba(0,0,0,.28)",
                    border: "1px solid rgba(255,255,255,.1)"
                  }}
                >
                  <strong
                    style={{
                      color: "#00D9FF",
                      letterSpacing: "1px",
                      fontSize: "13px"
                    }}
                  >
                    DISEÑO DE FONDO
                  </strong>

                  <p
                    style={{
                      color: "#8298AA",
                      fontSize: "12px",
                      margin: "6px 0 13px"
                    }}
                  >
                    Elige uno de los ocho diseños disponibles en Android.
                  </p>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      gap: "9px"
                    }}
                  >
                    {Object.entries(GRADIENTS).map(([name, colors]) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => saveOwnGradient(name)}
                        disabled={ownGradientSaving}
                        style={{
                          minHeight: "58px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          padding: "10px",
                          borderRadius: "9px",
                          border:
                            ownProfile.gradientePerfil === name
                              ? "2px solid #00D9FF"
                              : "1px solid rgba(255,255,255,.18)",
                          background: `linear-gradient(110deg, ${colors[0]}, ${colors[1]})`,
                          color: "#fff",
                          fontSize: "11px",
                          fontWeight: 900,
                          textTransform: "uppercase",
                          cursor: "pointer"
                        }}
                      >
                        {name}
                        {ownProfile.gradientePerfil === name ? (
                          <span>✓</span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {!ownProfileLoading && !ownProfile && (
              <div className="matches-state matches-error">
                <p>
                  {ownProfileError ||
                    "NO SE ENCONTRÓ TU DOCUMENTO DE JUGADOR."}
                </p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => refreshOwnProfile(true)}
                >
                  REINTENTAR
                </button>
              </div>
            )}

            {ownProfileError && ownProfile && (
              <p
                style={{
                  color: "#FF8290",
                  fontSize: "12px",
                  textAlign: "center"
                }}
              >
                {ownProfileError}
              </p>
            )}

            {ownProfileMessage && (
              <p
                style={{
                  color: "#67E6A5",
                  fontSize: "12px",
                  textAlign: "center",
                  fontWeight: 800
                }}
              >
                {ownProfileMessage}
              </p>
            )}

            <button
              type="button"
              onClick={closeOwnProfile}
              style={{
                width: "100%",
                marginTop: "18px",
                padding: "13px",
                borderRadius: "9px",
                border: "1px solid rgba(0,217,255,.35)",
                background: "rgba(0,217,255,.1)",
                color: "#DDF9FF",
                fontWeight: 900,
                letterSpacing: "1px"
              }}
            >
              CERRAR PERFIL
            </button>
          </section>
        </div>

        <Marcos
          open={marcosOpen}
          onClose={closeMarcosCatalog}
          onEquip={saveOwnFrame}
          currentFrame={ownProfile?.marcoPerfil || "ninguno"}
          photoUrl={ownProfile?.fotoPerfil || ""}
          playerName={displayName}
          marcosDesbloqueados={ownProfile?.marcosDesbloqueados || []}
        />

        {operatorsOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Catálogo de operadores"
            onClick={closeOperatorsCatalog}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 10070,
              display: "grid",
              placeItems: "center",
              padding: "14px",
              background: "rgba(0,0,0,.88)",
              backdropFilter: "blur(8px)"
            }}
          >
            <section
              onClick={(event) => event.stopPropagation()}
              style={{
                width: "min(100%, 620px)",
                maxHeight: "90vh",
                overflowY: "auto",
                boxSizing: "border-box",
                padding: "20px 16px",
                borderRadius: "17px",
                border: "1px solid rgba(255,190,65,.48)",
                background: "linear-gradient(145deg,#171306,#080B12 58%,#17202B)",
                color: "#fff",
                boxShadow: "0 0 38px rgba(255,190,65,.12)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "7px" }}>
                <div>
                  <small style={{ color: "#FFD36A", fontWeight: 900, letterSpacing: "1.5px" }}>LIGA4VS4 · ARMAMENTO</small>
                  <h2 style={{ margin: "5px 0 0", fontSize: "21px" }}>ELIGE TU OPERADOR</h2>
                </div>
                <button
                  type="button"
                  onClick={closeOperatorsCatalog}
                  disabled={operatorsSaving}
                  aria-label="Cerrar catálogo"
                  style={{ width: "38px", height: "38px", borderRadius: "50%", border: "1px solid rgba(255,190,65,.4)", background: "rgba(0,0,0,.35)", color: "#fff", fontSize: "23px", cursor: "pointer" }}
                >×</button>
              </div>

              <p style={{ color: "#AABBCB", fontSize: "12px", lineHeight: 1.5, margin: "8px 0 15px" }}>
                Selecciona un personaje del catálogo oficial. Tu elección se guardará en tu cuenta y aparecerá en tu perfil público.
              </p>

              {operatorsLoading ? (
                <div className="matches-state"><span className="matches-spinner" /><p>CARGANDO CATÁLOGO...</p></div>
              ) : operatorsList.length > 0 ? (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "10px" }}>
                    {operatorsList.map((operator) => {
                      const active = operatorDraftId === operator.id;
                      return (
                        <button
                          key={operator.id}
                          type="button"
                          onClick={() => setOperatorDraftId(operator.id)}
                          style={{
                            minWidth: 0,
                            padding: "10px",
                            borderRadius: "12px",
                            border: active ? "2px solid #FFD36A" : "1px solid rgba(255,255,255,.14)",
                            background: active ? "linear-gradient(145deg,rgba(255,190,65,.17),rgba(10,14,22,.95))" : "rgba(255,255,255,.035)",
                            color: "#fff",
                            textAlign: "center",
                            cursor: "pointer",
                            boxShadow: active ? "0 0 17px rgba(255,190,65,.16)" : "none"
                          }}
                        >
                          <div style={{ height: "118px", display: "grid", placeItems: "center", marginBottom: "7px" }}>
                            <img src={operator.imagenUrl} alt={operator.nombre} loading="lazy" style={{ maxWidth: "100%", maxHeight: "116px", objectFit: "contain" }} />
                          </div>
                          <strong style={{ display: "block", color: active ? "#FFD36A" : "#EAF2F8", fontSize: "12px", letterSpacing: ".5px" }}>{operator.nombre}</strong>
                          {operator.descripcion && <small style={{ display: "block", marginTop: "5px", color: "#91A5B7", fontSize: "10px", lineHeight: 1.35 }}>{operator.descripcion}</small>}
                          {active && <small style={{ display: "block", marginTop: "7px", color: "#FFD36A", fontWeight: 900 }}>✓ SELECCIONADO</small>}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={saveOwnOperator}
                    disabled={!operatorDraftId || operatorsSaving}
                    style={{ width: "100%", marginTop: "16px", padding: "14px", border: 0, borderRadius: "9px", background: operatorsSaving ? "#6F633F" : "linear-gradient(135deg,#FFD36A,#D68A20)", color: "#171006", fontWeight: 1000, letterSpacing: "1px", cursor: operatorsSaving ? "wait" : "pointer" }}
                  >
                    {operatorsSaving ? "EQUIPANDO OPERADOR..." : "CONFIRMAR Y EQUIPAR"}
                  </button>
                </>
              ) : null}

              {operatorsError && (
                <p style={{ color: "#FF9AA5", fontSize: "12px", textAlign: "center", fontWeight: 800, margin: "14px 0 0" }}>{operatorsError}</p>
              )}
            </section>
          </div>
        )}
      </>
    );
  };

  // =========================================
  // AVATAR FLOTANTE DEL PERFIL PROPIO
  // =========================================

  const renderOwnFloatingAvatar = () => {
    if (!user?.uid || !ownProfile) return null;

    const frameId = ownProfile.marcoPerfil || "ninguno";

    const playerName =
      ownProfile.nick ||
      user?.displayName ||
      user?.email?.split("@")[0] ||
      "J";

    const photoUrl =
      ownProfile.fotoPerfil ||
      user?.photoURL ||
      "";

    return (
      <>
        <div
          className="liga4vs4-own-floating-avatar"
          role="button"
          tabIndex={0}
          aria-label="Abrir mi perfil"
          onPointerDown={handleOwnAvatarPointerDown}
          onPointerMove={handleOwnAvatarPointerMove}
          onPointerUp={handleOwnAvatarPointerUp}
          onPointerCancel={handleOwnAvatarPointerCancel}
          onClick={handleOwnAvatarClick}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openOwnProfile();
            }
          }}
          style={{
            position: "fixed",
            left: ownAvatarPosition?.left ?? Math.max(8, window.innerWidth - 80),
            top: ownAvatarPosition?.top ?? Math.max(8, window.innerHeight - 135),

            width: "60px",
            height: "60px",

            padding: 0,
            margin: 0,

            border: 0,
            outline: 0,
            boxShadow: "none",

            borderRadius: "50%",
            background: "transparent",
            overflow: "visible",

            cursor: "pointer",
            touchAction: "none",

            WebkitTapHighlightColor: "transparent",

            zIndex: 9999,

            animation: "ownProfileAvatarIn .25s ease-out"
          }}
        >
          {ownAvatarMessage && (
            <div
              aria-live="polite"
              style={{
                position: "absolute",
                right: "72px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "max-content",
                maxWidth: "min(250px, 70vw)",
                minWidth: "min(190px, 62vw)",
                boxSizing: "border-box",
                padding: "17px 19px 15px",
                border: "2px solid #00DFFF",
                borderRadius: "17px 17px 17px 7px",
                background:
                  "linear-gradient(145deg, rgba(3,28,47,.99), rgba(0,9,19,.99))",
                color: "#F4FCFF",
                fontSize: "14px",
                fontWeight: 900,
                lineHeight: 1.3,
                letterSpacing: ".15px",
                textAlign: "center",
                whiteSpace: "normal",
                boxShadow:
                  "0 0 10px rgba(0,217,255,.95), 0 0 28px rgba(0,160,255,.42), inset 0 0 18px rgba(0,217,255,.12)",
                pointerEvents: "none",
                animation: "ownAvatarMessageIn .28s ease-out",
                zIndex: 2
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "9px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#00E9FF",
                  fontSize: "19px",
                  textShadow: "0 0 9px #00DFFF"
                }}
              >
                ❄
              </span>

              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  right: "10px",
                  bottom: "9px",
                  color: "#7CEFFF",
                  fontSize: "13px",
                  textShadow: "0 0 8px #00DFFF"
                }}
              >
                ❄
              </span>

              <button
                type="button"
                aria-label="Desactivar mensajes del avatar"
                title="Cerrar mensajes"
                onPointerDown={(event) => {
                  event.stopPropagation();
                }}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setOwnAvatarMessagesDisabled(true);
                  setOwnAvatarMessage("");
                }}
                style={{
                  position: "absolute",
                  left: "-34px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "25px",
                  height: "25px",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1.5px solid #00DFFF",
                  borderRadius: "50%",
                  background: "linear-gradient(145deg, rgba(5,42,62,.98), rgba(0,12,24,.98))",
                  color: "#20E8FF",
                  fontSize: "17px",
                  fontWeight: 900,
                  lineHeight: 1,
                  boxShadow: "0 0 8px rgba(0,217,255,.7), inset 0 0 7px rgba(0,217,255,.18)",
                  cursor: "pointer",
                  pointerEvents: "auto",
                  zIndex: 5
                }}
              >
                ×
              </button>

              <span
                style={{
                  display: "block",
                  padding: "0 9px",
                  color: "#19E9FF",
                  fontSize: "14px",
                  fontStyle: "italic",
                  fontWeight: 1000,
                  textShadow: "0 0 10px rgba(0,217,255,.85)"
                }}
              >
                {ownAvatarMessage.startsWith("¡Hola,") ? (
                  <>
                    ¡Hola,{" "}
                    <span
                      style={{
                        color: "#FFD84A",
                        textShadow: "0 0 10px rgba(255,210,45,.9)"
                      }}
                    >
                      {ownAvatarMessage.slice(7, -1)}
                    </span>
                    !
                  </>
                ) : (
                  ownAvatarMessage
                )}
              </span>

              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  right: "-8px",
                  top: "50%",
                  width: "14px",
                  height: "14px",
                  transform: "translateY(-50%) rotate(-45deg)",
                  borderTop: "2px solid #00DFFF",
                  borderRight: "2px solid #00DFFF",
                  background: "#010C17",
                  boxShadow: "4px 4px 8px rgba(0,217,255,.2)"
                }}
              />
            </div>
          )}

          {frameId !== "ninguno" ? (
            <MarcoAvatar
              frameId={frameId}
              photoUrl={photoUrl}
              playerName={playerName}
              size={60}
            />
          ) : photoUrl ? (
            <img
              src={photoUrl}
              alt={playerName}
              draggable={false}
              style={{
                position: "absolute",
                left: 0,
                top: 0,

                width: "60px",
                height: "60px",

                padding: 0,
                margin: 0,

                border: 0,
                outline: 0,
                boxShadow: "none",

                borderRadius: "50%",
                objectFit: "cover",

                pointerEvents: "none",
                userSelect: "none",

                zIndex: 1
              }}
            />
          ) : (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,

                width: "60px",
                height: "60px",

                padding: 0,
                margin: 0,

                border: 0,
                outline: 0,
                boxShadow: "none",

                borderRadius: "50%",

                display: "grid",
                placeItems: "center",

                color: "#fff",
                fontSize: "24px",
                fontWeight: 900,

                background:
                  "linear-gradient(145deg,#0C4261,#071827)",

                pointerEvents: "none",

                zIndex: 1
              }}
            >
              {String(playerName).slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>

        <style>{`
          .liga4vs4-own-floating-avatar,
          .liga4vs4-own-floating-avatar:hover,
          .liga4vs4-own-floating-avatar:focus,
          .liga4vs4-own-floating-avatar:focus-visible,
          .liga4vs4-own-floating-avatar:active {
            border: 0 !important;
            border-width: 0 !important;
            border-style: none !important;
            border-color: transparent !important;

            outline: 0 !important;
            outline-width: 0 !important;
            outline-style: none !important;
            outline-color: transparent !important;

            box-shadow: none !important;

            background: transparent !important;
            background-color: transparent !important;

            -webkit-tap-highlight-color: transparent !important;
            -webkit-focus-ring-color: transparent !important;

            appearance: none !important;
            -webkit-appearance: none !important;
          }

          .liga4vs4-own-floating-avatar::before,
          .liga4vs4-own-floating-avatar::after {
            content: none !important;
            display: none !important;

            width: 0 !important;
            height: 0 !important;

            padding: 0 !important;
            margin: 0 !important;

            border: 0 !important;
            outline: 0 !important;
            box-shadow: none !important;

            background: transparent !important;
          }

          @keyframes ownAvatarMessageIn {
            from {
              opacity: 0;
              transform: translate(7px, -50%) scale(.94);
            }
            to {
              opacity: 1;
              transform: translate(0, -50%) scale(1);
            }
          }

          @keyframes ownProfileAvatarIn {
            from {
              opacity: 0;
              transform: scale(.7);
            }

            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </>
    );
  };

  // =========================================
  // VENTANA PERFIL DEL JUGADOR
  // =========================================

  const renderPlayerMenu = () => {
    if (!selectedPlayer) return null;

    const gradientName =
      selectedPlayerProfile?.gradientePerfil || "";

    const gradient =
      GRADIENTS[gradientName] || ["#071827", "#123D59"];

    return (
      <div
        className="player-profile-overlay"
        onClick={closePlayerMenu}
      >
        <section
          className="player-profile-modal"
          onClick={(event) => event.stopPropagation()}
          style={{
            width: "min(94vw, 520px)",
            maxWidth: "520px",
            maxHeight: "92vh",
            overflowY: "auto",
            boxSizing: "border-box",
            padding: "24px 22px"
          }}
        >
          <div className="player-profile-heading">
            PERFIL DEL JUGADOR
          </div>

          <button
            type="button"
            className="player-profile-avatar"
            onClick={() =>
              selectedPlayerPhoto &&
              setExpandedProfilePhoto(true)
            }
            aria-label="Ampliar foto de perfil"
            style={{
              background: "transparent",
              cursor: selectedPlayerPhoto ? "zoom-in" : "default",
              width: "clamp(116px, 31vw, 142px)",
              height: "clamp(116px, 31vw, 142px)",
              minWidth: "116px",
              minHeight: "116px",
              padding: 0,
              border: 0,
              borderRadius: "50%",
              overflow: "visible",
              boxShadow: "none",
              display: "grid",
              placeItems: "center"
            }}
          >
            <MarcoAvatar
              frameId={selectedPlayerProfile?.marcoPerfil || "ninguno"}
              photoUrl={selectedPlayerPhoto || ""}
              playerName={selectedPlayerProfile?.nick || selectedPlayer}
              size={138}
            />
          </button>

          {playerPhotoLoading ? (
            <p className="player-profile-photo-status">
              BUSCANDO JUGADOR...
            </p>
          ) : playerPhotoStatus ? (
            <p className="player-profile-photo-status">
              {playerPhotoStatus}
            </p>
          ) : null}

          <h3 className="player-profile-name">
            {selectedPlayerProfile?.nick || selectedPlayer}
          </h3>

          {selectedPlayerProfile?.equipo && (
            <p
              style={{
                color: "#00D9FF",
                textAlign: "center",
                fontSize: "12px",
                fontWeight: "700",
                margin: "5px 0"
              }}
            >
              {selectedPlayerProfile.equipo}
            </p>
          )}
          {selectedPlayerProfile?.operadorNombre && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", margin: "9px 0", color: "#FFD36A", fontSize: "11px", fontWeight: 900 }}>
              {selectedPlayerProfile.operadorImagenUrl && <img src={selectedPlayerProfile.operadorImagenUrl} alt="" style={{ width: "34px", height: "34px", objectFit: "contain" }} />}
              <span>OPERADOR: {selectedPlayerProfile.operadorNombre}</span>
            </div>
          )}

          {selectedPlayerProfile?.biografia && (
            <p
              style={{
                color: "#AABBCB",
                textAlign: "center",
                fontSize: "12px",
                margin: "8px 12px"
              }}
            >
              {selectedPlayerProfile.biografia}
            </p>
          )}

          <div className="player-profile-divider" />

          <button
            type="button"
            className="player-profile-option"
            onClick={openPlayerProfile}
          >
            <span
              className="player-profile-option-icon"
              style={{
                fontSize: "29px",
                width: "42px",
                minWidth: "42px",
                textAlign: "center"
              }}
            >
              ◉
            </span>

            <span>
              <strong>VER PERFIL</strong>
              <small>Información y biografía del jugador</small>
            </span>

            <b>›</b>
          </button>

          <button
            type="button"
            className="player-profile-option"
            onClick={openPlayerStats}
          >
            <span
              className="player-profile-option-icon"
              style={{
                fontSize: "29px",
                width: "42px",
                minWidth: "42px",
                textAlign: "center"
              }}
            >
              ◈
            </span>

            <span>
              <strong>VER STATS</strong>
              <small>Estadísticas individuales del jugador</small>
            </span>

            <b>›</b>
          </button>

          <button
            type="button"
            className="player-profile-option"
            onClick={openPlayerPosts}
          >
            <span
              className="player-profile-option-icon"
              style={{
                fontSize: "29px",
                width: "42px",
                minWidth: "42px",
                textAlign: "center"
              }}
            >
              ▣
            </span>

            <span>
              <strong>VER PUBLICACIONES</strong>
              <small>Jugadas destacadas de este jugador</small>
            </span>

            <b>›</b>
          </button>

          <button
            type="button"
            className="player-profile-close"
            onClick={closePlayerMenu}
          >
            CERRAR
          </button>
        </section>
      </div>
    );
  };

  // =========================================
  // PESTAÑAS PERFIL PÚBLICO
  // =========================================

  const renderPlayerTabs = () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "9px",
        width: "100%",
        margin: "20px 0 24px",
        padding: "5px",
        borderRadius: "12px",
        background: "rgba(3,12,22,.9)",
        border: "1px solid rgba(0,217,255,.18)"
      }}
    >
      {[
        ["profile", "PERFIL"],
        ["stats", "ESTADÍSTICAS"],
        ["posts", "ACTIVIDAD"]
      ].map(([tab, label]) => (
        <button
          key={tab}
          type="button"
          onClick={() => {
            if (tab === "stats") {
              if (playerView !== "stats" || !playerStats) {
                openPlayerStats();
              }
            } else if (tab === "posts") {
              openPlayerPosts();
            } else {
              setPlayerView("profile");
            }
          }}
          style={{
            minWidth: 0,
            padding: "15px 5px",
            border:
              playerView === tab
                ? "1px solid rgba(0,217,255,.7)"
                : "1px solid transparent",
            borderRadius: "8px",
            background:
              playerView === tab
                ? "linear-gradient(135deg,rgba(0,217,255,.2),rgba(0,91,140,.18))"
                : "transparent",
            color: playerView === tab ? "#00D9FF" : "#8197AA",
            fontSize: "clamp(11px, 2.8vw, 13px)",
            fontWeight: 900,
            letterSpacing: ".35px",
            cursor: "pointer"
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );

  // =========================================
  // IDENTIDAD PERFIL PÚBLICO
  // =========================================

  const renderPlayerIdentity = () => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
        margin: "18px 0 12px",
        width: "100%",
        boxSizing: "border-box"
      }}
    >
      <button
        type="button"
        onClick={() => {
          if (selectedPlayerProfile?.fotoPerfil) {
            setExpandedProfilePhoto(true);
          }
        }}
        aria-label="Ampliar foto de perfil"
        title="Ampliar foto"
        style={{
          width: "clamp(96px, 25vw, 116px)",
          height: "clamp(96px, 25vw, 116px)",
          padding: 0,
          border: 0,
          borderRadius: "50%",
          overflow: "visible",
          background: "transparent",
          cursor: selectedPlayerProfile?.fotoPerfil
            ? "zoom-in"
            : "default",
          flex: "0 0 auto",
          display: "grid",
          placeItems: "center"
        }}
      >
        <MarcoAvatar
          frameId={selectedPlayerProfile?.marcoPerfil || "ninguno"}
          photoUrl={selectedPlayerProfile?.fotoPerfil || ""}
          playerName={
            selectedPlayerProfile?.nick || selectedPlayer
          }
          size={110}
        />
      </button>

      <div style={{ textAlign: "left" }}>
        <strong
          style={{
            color: "#fff",
            display: "block",
            fontSize: "clamp(19px, 4vw, 23px)"
          }}
        >
          {selectedPlayerProfile?.nick || selectedPlayer}
        </strong>

        <small
          style={{
            color: "#00D9FF",
            fontWeight: 700
          }}
        >
          {selectedPlayerProfile?.equipo || ""}
        </small>
        {selectedPlayerProfile?.operadorNombre && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px", color: "#FFD36A", fontSize: "10px", fontWeight: 900 }}>
            {selectedPlayerProfile.operadorImagenUrl && <img src={selectedPlayerProfile.operadorImagenUrl} alt="" style={{ width: "27px", height: "27px", objectFit: "contain" }} />}
            <span>{selectedPlayerProfile.operadorNombre}</span>
          </div>
        )}
      </div>
    </div>
  );

  // =========================================
  // PERFIL PÚBLICO
  // =========================================

  const renderPlayerProfile = () => (
    <section
      className="web-section-placeholder"
      onTouchStart={handlePlayerProfileTouchStart}
      onTouchEnd={handlePlayerProfileTouchEnd}
      style={{
        width: "100%",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "22px 16px 110px",
        boxSizing: "border-box",
        touchAction: "pan-y"
      }}
    >
      <span className="placeholder-label">JUGADOR</span>

      <h2>PERFIL</h2>

      <div
        style={{
          margin: "0 auto 10px",
          maxWidth: "520px",
          padding: "8px 12px",
          borderRadius: "9px",
          border: "1px solid rgba(0,217,255,.12)",
          background: "rgba(0,217,255,.035)",
          textAlign: "center",
          color: "#6F8A9E",
          fontSize: "10px",
          fontWeight: 800,
          letterSpacing: ".8px"
        }}
      >
        ← DESLIZA HACIA LA IZQUIERDA PARA VOLVER A MI PERFIL
      </div>

      {renderPlayerIdentity()}
      {renderPlayerTabs()}

      <div
        style={{
          padding: "20px 16px",
          borderRadius: "12px",
          border: "1px solid rgba(0,217,255,.22)",
          background: "linear-gradient(145deg,rgba(5,25,43,.95),rgba(3,10,19,.95))",
          textAlign: "left"
        }}
      >
        <small
          style={{
            color: "#00D9FF",
            fontWeight: 800,
            letterSpacing: "1px"
          }}
        >
          BIOGRAFÍA
        </small>

        <p
          style={{
            color: selectedPlayerProfile?.biografia
              ? "#D5E0EA"
              : "#71899D",
            fontSize: "15px",
            lineHeight: 1.75,
            margin: "12px 0 0",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere"
          }}
        >
          {selectedPlayerProfile?.biografia ||
            "Este jugador todavía no ha añadido una biografía."}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginTop: "18px",
            paddingTop: "14px",
            borderTop: "1px solid rgba(0,217,255,.13)"
          }}
        >
          <span
            style={{
              color: "#91A8BA",
              fontSize: "12px",
              fontWeight: 700
            }}
          >
            {biographyLikes} ME GUSTA
          </span>

          <button
            type="button"
            onClick={toggleBiographyLike}
            disabled={biographyLikeBusy}
            aria-pressed={biographyLiked}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "10px 16px",
              borderRadius: "999px",
              border: biographyLiked
                ? "1px solid rgba(255,75,112,.75)"
                : "1px solid rgba(0,217,255,.4)",
              background: biographyLiked
                ? "rgba(255,55,100,.14)"
                : "rgba(0,217,255,.08)",
              color: biographyLiked ? "#FF6B91" : "#00D9FF",
              fontSize: "14px",
              fontWeight: 900,
              cursor: biographyLikeBusy ? "wait" : "pointer",
              opacity: biographyLikeBusy ? 0.65 : 1
            }}
          >
            <span
              style={{
                fontSize: "21px",
                lineHeight: 1
              }}
            >
              {biographyLiked ? "♥" : "♡"}
            </span>

            {biographyLikeBusy
              ? "GUARDANDO..."
              : biographyLiked
                ? "TE GUSTA"
                : "ME GUSTA"}
          </button>
        </div>
      </div>

      <button
        className="primary-button"
        onClick={closePlayerView}
        style={{ marginTop: "20px" }}
      >
        VOLVER A EQUIPOS
      </button>
    </section>
  );

  // =========================================
  // ESTADÍSTICAS
  // =========================================

  const renderPlayerStats = () => (
    <section
      className="web-section-placeholder"
      style={{
        width: "100%",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "22px 16px 110px",
        boxSizing: "border-box"
      }}
    >
      <span className="placeholder-label">PERFIL DEL JUGADOR</span>

      <h2>ESTADÍSTICAS</h2>

      {renderPlayerIdentity()}
      {renderPlayerTabs()}

      {statsLoading && (
        <div className="matches-state">
          <span className="matches-spinner" />
          <p>CARGANDO ESTADÍSTICAS...</p>
        </div>
      )}

      {!statsLoading && statsError && (
        <div className="matches-state matches-error">
          <p>{statsError}</p>
        </div>
      )}

      {!statsLoading && playerStats && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "13px",
              margin: "18px 0"
            }}
          >
            {[
              ["🏆", "RANKING", `#${playerStats.ranking}`],
              ["🎯", "BAJAS", formatNumber(playerStats.kills)],
              ["💀", "MUERTES", formatNumber(playerStats.deaths)],
              ["🤝", "ASISTENCIAS", formatNumber(playerStats.assists)],
              ["⚔️", "K/D GLOBAL", formatNumber(playerStats.kd, 2)],
              ["🗺️", "MAPAS JUGADOS", formatNumber(playerStats.maps)]
            ].map(([icon, label, value]) => (
              <div
                key={label}
                style={{
                  padding: "22px 13px",
                  minHeight: "112px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  border: "1px solid rgba(0,217,255,.3)",
                  borderRadius: "12px",
                  background: "rgba(5,20,35,.75)"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "9px"
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      fontSize: "25px",
                      lineHeight: 1
                    }}
                  >
                    {icon}
                  </span>

                  <small
                    style={{
                      display: "block",
                      color: "#8EA6BA",
                      fontSize: "12px",
                      fontWeight: "800",
                      letterSpacing: ".45px"
                    }}
                  >
                    {label}
                  </small>
                </div>

                <strong
                  style={{
                    display: "block",
                    color: "#00D9FF",
                    fontSize: "clamp(27px, 5vw, 34px)",
                    marginTop: "9px",
                    lineHeight: 1.1
                  }}
                >
                  {value}
                </strong>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "10px",
              margin: "15px 0"
            }}
          >
            {[
              [
                "🟢",
                "GANADOS",
                playerStats.hasWins
                  ? formatNumber(playerStats.wins)
                  : "—"
              ],
              [
                "🔴",
                "PERDIDOS",
                playerStats.hasLosses
                  ? formatNumber(playerStats.losses)
                  : "—"
              ],
              [
                "📈",
                "VICTORIAS",
                playerStats.hasMaps
                  ? `${formatNumber(playerStats.winRate, 1)}%`
                  : "—"
              ]
            ].map(([icon, label, value]) => (
              <div
                key={label}
                style={{
                  padding: "17px 8px",
                  minHeight: "78px",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,.04)",
                  border: "1px solid rgba(255,255,255,.1)"
                }}
              >
                <small
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    color: "#8EA6BA",
                    fontSize: "11px",
                    fontWeight: 800
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{ fontSize: "18px" }}
                  >
                    {icon}
                  </span>

                  {label}
                </small>

                <strong
                  style={{
                    color: "#fff",
                    fontSize: "clamp(19px, 3.8vw, 23px)",
                    display: "block",
                    marginTop: "5px"
                  }}
                >
                  {value}
                </strong>
              </div>
            ))}
          </div>

          <p
            style={{
              color: "#71899D",
              fontSize: "12px",
              textAlign: "center",
              marginTop: "15px"
            }}
          >
            POSICIÓN CALCULADA POR BAJAS ACUMULADAS
          </p>
        </>
      )}

      <button
        className="primary-button"
        onClick={closePlayerView}
      >
        VOLVER
      </button>
    </section>
  );

  // =========================================
  // PUBLICACIONES
  // =========================================

  const renderPlayerPosts = () => (
    <section
      className="web-section-placeholder"
      style={{
        width: "100%",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "22px 16px 110px",
        boxSizing: "border-box"
      }}
    >
      <span className="placeholder-label">PERFIL DEL JUGADOR</span>

      <h2>JUGADAS DESTACADAS</h2>

      {renderPlayerIdentity()}
      {renderPlayerTabs()}

      {postsLoading && (
        <div className="matches-state">
          <span className="matches-spinner" />
          <p>CARGANDO PUBLICACIONES...</p>
        </div>
      )}

      {!postsLoading && postsError && (
        <div className="matches-state matches-error">
          <p>{postsError}</p>
        </div>
      )}

      {!postsLoading && !postsError && playerPosts.length === 0 && (
        <div className="matches-state">
          <p>ESTE JUGADOR TODAVÍA NO TIENE PUBLICACIONES.</p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "18px",
          marginTop: "15px"
        }}
      >
        {playerPosts.map((post) => {
          const postNick = toDisplayText(
            post.nick || post.nombre || selectedPlayer,
            "JUGADOR"
          );
          const postTeam = toDisplayText(
            post.equipo || selectedPlayerProfile?.equipo
          );
          const postDescription = toDisplayText(post.descripcion);
          const postMediaUrl = toDisplayText(post.mediaUrl);
          const isVideo = toDisplayText(post.mediaType).startsWith("video/");

          return (
            <article
              key={post.id}
              style={{
                overflow: "hidden",
                borderRadius: "12px",
                background: "rgba(5,15,27,.9)",
                border: "1px solid rgba(0,217,255,.2)",
                textAlign: "left"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "12px"
                }}
              >
                <MarcoAvatar
                  frameId={selectedPlayerProfile?.marcoPerfil || "ninguno"}
                  photoUrl={selectedPlayerProfile?.fotoPerfil || ""}
                  playerName={
                    selectedPlayerProfile?.nick ||
                    postNick
                  }
                  size={46}
                />

                <div>
                  <strong
                    style={{
                      color: "#fff",
                      display: "block"
                    }}
                  >
                    {postNick}
                  </strong>

                  <small style={{ color: "#00D9FF" }}>
                    {postTeam}
                  </small>
                </div>
              </div>

              {postMediaUrl &&
                (isVideo ? (
                  <video
                    src={postMediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    style={{
                      display: "block",
                      width: "100%",
                      maxHeight: "440px",
                      background: "#000"
                    }}
                  />
                ) : (
                  <img
                    src={postMediaUrl}
                    alt="Publicación del jugador"
                    loading="lazy"
                    style={{
                      display: "block",
                      width: "100%",
                      maxHeight: "440px",
                      objectFit: "contain",
                      background: "#000"
                    }}
                  />
                ))}

              {postDescription && (
                <p
                  style={{
                    color: "#E5EDF5",
                    padding: "12px",
                    margin: 0,
                    fontSize: "13px",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere"
                  }}
                >
                  {postDescription}
                </p>
              )}

              <div
                style={{
                  padding: "0 12px 12px",
                  color: "#7890A5",
                  fontSize: "10px"
                }}
              >
                {formatPostDate(post.createdAt)}
              </div>
            </article>
          );
        })}
      </div>

      <button
        className="primary-button"
        onClick={closePlayerView}
      >
        VOLVER
      </button>
    </section>
  );

  // =========================================
  // RETORNO DEL HOOK
  // =========================================

  return {
    ownProfile,
    ownProfileLoading,
    ownProfileOpen,
    ownProfileError,
    ownProfileMessage,
    ownBiographyDraft,
    ownBiographyEditing,
    ownProfileSaving,
    ownPhotoUploading,
    ownGradientSaving,
    ownAvatarPosition,
    ownAvatarDragStart,
    ownAvatarWasDragged,
    operatorsOpen,
    operatorsLoading,
    operatorsSaving,
    operatorsList,

    selectedPlayer,
    selectedPlayerPhoto,
    playerPhotoLoading,
    playerPhotoStatus,
    selectedPlayerProfile,
    biographyLikes,
    biographyLiked,
    biographyLikeBusy,
    expandedProfilePhoto,

    playerView,
    playerStats,
    statsLoading,
    statsError,
    playerPosts,
    postsLoading,
    postsError,

    resetOwnProfile,
    closePlayerMenu,
    openPlayerMenu,
    openPlayerStats,
    closePlayerView,
    toggleBiographyLike,

    renderExpandedProfilePhoto,
    renderOwnProfile,
    renderOwnFloatingAvatar,
    renderPlayerMenu,
    renderPlayerProfile,
    renderPlayerStats,
    renderPlayerPosts
  };
}
