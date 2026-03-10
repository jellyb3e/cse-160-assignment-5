import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

async function main() {
    const clock = new THREE.Timer();

    const canvas = document.querySelector('#c');
    const renderer = new THREE.WebGLRenderer({antialias: true, canvas});
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const fov = 75;
    const aspect = 3/2;
    const near = 0.1;
    const far = 100;
    const camera = new THREE.PerspectiveCamera(fov,aspect,near,far);
    camera.position.set(2,3,5);

    const scene = new THREE.Scene();
    const geometry = new THREE.SphereGeometry(1);

    const geo = new THREE.OctahedronGeometry();

    const light = new THREE.DirectionalLight(0xede6b7, 10);
    light.position.set(-5,7,-5);
    light.lookAt(new THREE.Vector3(0,0,0));
    scene.add(light)

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const hemisphere = new THREE.HemisphereLight(0x202736,0x377d16,2);
    scene.add(hemisphere);

    const gltfLoader = new GLTFLoader();

    let ladybug = await makeLadybug(0,0);
    scene.add(ladybug);
    let ladybug1 = await makeLadybug(3,2);
    ladybug1.rotation.set(0,Math.PI/4,0);
    scene.add(ladybug1);

    let ladybug2 = await makeLadybug(-1,4);
    ladybug2.rotation.set(0,-2*Math.PI/3,0);
    scene.add(ladybug2);
    let ladybug3 = await makeLadybug(-2,4,0);
    ladybug3.rotation.set(0,-2*Math.PI/3,0);
    ladybug3.scale.set(.5,.5,.5);
    scene.add(ladybug3);

    let vines0 = await loadModel('models/Vines.glb');
    vines0.position.set(5,2.5,-5);
    scene.add(vines0);

    let vines1 = await loadModel('models/Vines.glb');
    vines1.position.set(4.5,2,-5.5);
    vines1.rotation.set(0,-Math.PI/4,0);
    scene.add(vines1);

    let waterfall = await loadModel('models/Waterfall.glb');
    waterfall.scale.set(.25,.25,.25);
    waterfall.rotation.set(0,Math.PI/4,0);
    waterfall.position.set(5,-1.75,-5);
    scene.add(waterfall);

    let rock = await loadModel('models/Rock.glb');
    rock.scale.set(4,4,4);
    rock.position.set(-4,0,-4);
    scene.add(rock);

    let cluster = await makeCluster(1,1.5,-3);
    scene.add(cluster);
    let cluster1 = await makeCluster(-4,2,2,Math.PI);
    cluster1.scale.set(1.5,1.5,1.5);
    scene.add(cluster1);

    let dandelion = await loadModel('models/Dandelion.glb');
    dandelion.position.set(4,1.5,4);
    dandelion.scale.set(.75,.75,.75);
    scene.add(dandelion);

    const moon = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({color:0xede6b7}));    
    moon.scale.set(1,1,1);
    moon.position.set(-5,7,-5);
    scene.add(moon);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0, 0);
    controls.update();

    const loader = new THREE.TextureLoader();
    loader.load('grass.png', (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearMipMapLinearFilter;
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(5,5);
        const material = new THREE.MeshBasicMaterial({
            map: texture,
        });
        const groundplane = new THREE.Mesh(new THREE.PlaneGeometry(14,14), material);
        groundplane.rotation.x = Math.PI * -.5;
        scene.add(groundplane);
    });

    const texture = loader.load(
    'starfield.jpg',
    () => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      scene.background = texture;
    });

    const stars = [
        makeStar(-2,0,5),
        makeStar(-4,-1,4),
        makeStar(-1,-2,6),
        makeStar(0,-4,5),
        makeStar(-3,-3,4),
        makeStar(0,1,6),
        makeStar(-3,2,5),
        makeStar(-4,4,4),
        makeStar(1,-1,6),
        makeStar(3,0,5),
        makeStar(3,3,4),
        makeStar(4,2,6),
        makeStar(-1,3,5),
        makeStar(2,2,4),
        makeStar(4,1,6),
        makeStar(3,4,5),
        makeStar(-4,-4,5),
        makeStar(3,-3,5),
    ];

    function render() {
        clock.update();

        const delta = clock.getDelta();
        controls.update(delta);

        stars.forEach((star, ndx) => {
            const speed = 1 + ndx * .1;
            const rot = clock.getElapsed() * speed;
            star.rotation.x = rot;
            star.rotation.y = rot;
        });

        renderer.render(scene, camera);
        requestAnimationFrame(render);
    }

    function makeStar(x,z,y) {
        const scale = .1;
        const material = new THREE.MeshPhongMaterial({color:0xede6b7});
        const star = new THREE.Mesh(geo, material);
        scene.add(star);
        
        star.scale.set(scale,scale,scale);
        star.position.set(x,y,z);
        
        return star;
    }

    async function makeCluster(x,y,z,rotY=0) {
        let cluster = await loadModel('models/Dandelion.glb');
        cluster.position.set(x,y,z);

        let dand1 = await loadModel('models/Dandelion.glb');
        dand1.scale.set(1.6,1.6,1.6);
        dand1.position.set(-1,1.2,0);
        dand1.rotation.set(0,-Math.PI/1,0);
        cluster.add(dand1);

        cluster.rotation.set(0,rotY,0);
        return cluster;
    }

    async function loadModel(path) {
        let gltf = await gltfLoader.loadAsync(path);
        return gltf.scene;
    }

    async function makeLadybug(x,z,y=.1) {
        let ladybug = await loadModel('models/Ladybug.glb');
        ladybug.position.set(x,y,z);

        return ladybug;
    }

    requestAnimationFrame(render);
}

main();